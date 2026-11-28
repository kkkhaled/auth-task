import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

@Injectable()
export class AppLoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();

    const currentTime = new Date().toISOString();
    const contentType = req.headers['content-type'] ?? 'none';
    console.log(
      `[Request] ${currentTime} | ${req.method} ${req.path} | content-type=${contentType}`,
    );

    const now = Date.now();
    return next.handle().pipe(
      tap(() => {
        console.log(
          `[Response] ${context.switchToHttp().getResponse().statusCode} | ${Date.now() - now}ms`,
        );
      }),
      catchError((error) => {
        console.log(
          `[Error] ${error.status ?? error.code ?? 500} | ${Date.now() - now}ms`,
        );
        throw error;
      }),
    );
  }
}
