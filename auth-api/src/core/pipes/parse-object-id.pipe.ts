import { Injectable, PipeTransform } from '@nestjs/common';
import { isValidObjectId, Types } from 'mongoose';
import { AppException } from '../exception/app-exception';

/** Validates a route param as a Mongo ObjectId: @Param('id', ParseObjectIdPipe) id: Types.ObjectId */
@Injectable()
export class ParseObjectIdPipe
  implements PipeTransform<string, Types.ObjectId>
{
  transform(value: string): Types.ObjectId {
    // isValidObjectId also accepts any 12-char string, so require 24 hex chars.
    if (!isValidObjectId(value) || !/^[a-f\d]{24}$/i.test(value)) {
      throw new AppException('Invalid id', {
        field: 'id',
        message: { english: 'Invalid id', arabic: 'المعرف غير صالح' },
      });
    }
    return new Types.ObjectId(value);
  }
}
