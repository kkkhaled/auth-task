import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Error as MongooseError, mongo } from 'mongoose';
import { AppException } from './app-exception';
import { ErrorType } from '../types/error-type.enum';
import { IResponseData } from '../types/response-data.interface';

type ErrorBody = IResponseData & { type: ErrorType } & Record<string, unknown>;
type Message = { english: string; arabic: string };

/** Bilingual messages for unique fields; any other field falls back to "<field> already exists". */
const DUPLICATE_FIELD_MESSAGES: Record<string, Message> = {
  email: {
    english: 'Email already exists',
    arabic: 'البريد الإلكتروني موجود بالفعل',
  },
  phone: {
    english: 'Phone number already exists',
    arabic: 'رقم الهاتف موجود بالفعل',
  },
  username: {
    english: 'Username already exists',
    arabic: 'اسم المستخدم موجود بالفعل',
  },
};

const VALIDATION_ARABIC = 'خطأ في التحقق من صحة البيانات';

/**
 * Every error body has the shape `{ code, type, message, field?, errors?, ... }`.
 * `type` (ErrorType) tells clients whether `message` is written for end users
 * (APP_ERROR) or is technical and should be replaced by a generic message.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  /** When true, raw error messages are added to 500 responses as `details`. */
  constructor(private readonly exposeErrorDetails = false) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const body = (
      code: number,
      type: ErrorType,
      message: Message,
      extra: Record<string, unknown> = {},
    ): ErrorBody => ({
      code,
      type,
      message,
      ...extra,
      timestamp: new Date().toISOString(),
      path: request.url,
    });

    const details = (error: Error) =>
      this.exposeErrorDetails ? error.message : undefined;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: ErrorBody = body(
      status,
      ErrorType.Internal,
      { english: 'Internal server error', arabic: 'خطأ داخلي في الخادم' },
      { method: request.method },
    );

    // Custom AppException: a message written for the user
    if (exception instanceof AppException) {
      status = exception.code || HttpStatus.BAD_REQUEST;
      errorResponse = body(status, ErrorType.App, exception.error.message, {
        field: exception.error.field,
      });
    }
    // MongoDB unique index violation: also a user-facing message
    else if (
      exception instanceof mongo.MongoServerError &&
      exception.code === 11000
    ) {
      status = HttpStatus.CONFLICT;
      const field =
        Object.keys(exception.keyPattern ?? exception.keyValue ?? {})[0] ??
        'field';
      errorResponse = body(
        status,
        ErrorType.App,
        DUPLICATE_FIELD_MESSAGES[field] ?? {
          english: `${field} already exists`,
          arabic: `${field} موجود بالفعل`,
        },
        { field },
      );
    }
    // Schema validation failed on save/create
    else if (exception instanceof MongooseError.ValidationError) {
      status = HttpStatus.BAD_REQUEST;
      const errors = Object.values(exception.errors).map((error) => ({
        field: error.path,
        message: error.message,
      }));
      errorResponse = body(
        status,
        ErrorType.Validation,
        {
          english: errors.map((error) => error.message).join(', '),
          arabic: VALIDATION_ARABIC,
        },
        { field: errors[0]?.field ?? 'validation', errors },
      );
    }
    // Invalid ObjectId or a value of the wrong type in a query
    else if (exception instanceof MongooseError.CastError) {
      status = HttpStatus.BAD_REQUEST;
      errorResponse = body(
        status,
        ErrorType.Validation,
        {
          english: `Invalid value for ${exception.path}`,
          arabic: `قيمة غير صالحة للحقل ${exception.path}`,
        },
        { field: exception.path },
      );
    }
    // orFail() / save() on a removed document
    else if (exception instanceof MongooseError.DocumentNotFoundError) {
      status = HttpStatus.NOT_FOUND;
      errorResponse = body(
        status,
        ErrorType.NotFound,
        { english: 'Record not found', arabic: 'السجل غير موجود' },
        { field: 'id' },
      );
    }
    // Any other database error
    else if (
      exception instanceof mongo.MongoError ||
      exception instanceof MongooseError
    ) {
      status = HttpStatus.BAD_REQUEST;
      errorResponse = body(
        status,
        ErrorType.Database,
        {
          english: 'Database operation failed',
          arabic: 'فشل في عملية قاعدة البيانات',
        },
        { field: 'database', details: details(exception) },
      );
    }
    // Nest HTTP exceptions, including class-validator errors
    else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse() as any;

      if (status === HttpStatus.BAD_REQUEST && exceptionResponse.message) {
        const messages = Array.isArray(exceptionResponse.message)
          ? exceptionResponse.message
          : [exceptionResponse.message];
        errorResponse = body(
          status,
          ErrorType.Validation,
          { english: messages.join(', '), arabic: VALIDATION_ARABIC },
          { field: 'validation', errors: messages },
        );
      } else {
        errorResponse = body(status, ErrorType.Http, {
          english: exceptionResponse.message || exception.message,
          arabic: 'حدث خطأ في الخادم',
        });
      }
    }
    // JWT and generic errors
    else if (exception instanceof Error) {
      if (exception.name === 'JsonWebTokenError') {
        status = HttpStatus.UNAUTHORIZED;
        errorResponse = body(
          status,
          ErrorType.Unauthorized,
          {
            english: 'Invalid authentication token',
            arabic: 'رمز المصادقة غير صالح',
          },
          { field: 'authorization' },
        );
      } else if (exception.name === 'TokenExpiredError') {
        status = HttpStatus.UNAUTHORIZED;
        errorResponse = body(
          status,
          ErrorType.Unauthorized,
          {
            english: 'Authentication token expired',
            arabic: 'انتهت صلاحية رمز المصادقة',
          },
          { field: 'authorization' },
        );
      } else if (exception.message === 'User not found') {
        status = HttpStatus.UNAUTHORIZED;
        errorResponse = body(
          status,
          ErrorType.Unauthorized,
          {
            english: 'User not found or session expired',
            arabic: 'المستخدم غير موجود أو انتهت الجلسة',
          },
          { field: 'authorization' },
        );
      } else {
        errorResponse = body(
          status,
          ErrorType.Internal,
          { english: 'Internal server error', arabic: 'خطأ داخلي في الخادم' },
          { details: details(exception) },
        );
      }
    }

    console.error('Exception caught:', {
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      error: exception,
      stack: exception instanceof Error ? exception.stack : undefined,
    });

    response.status(status).json(errorResponse);
  }
}
