import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class GeneralQueryDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => Number(value))
  public page: number = 1;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => Number(value))
  public pageSize: number = 10;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  public all: boolean = false;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  public search?: string;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  public isExportToExcel: boolean = false;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  public isExportToPdf: boolean = false;
}
