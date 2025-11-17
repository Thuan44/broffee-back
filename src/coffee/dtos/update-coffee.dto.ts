import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsUUID,
  IsDateString,
} from 'class-validator';

export class UpdateCoffeeDto {
  @IsString()
  title: string;

  @IsString()
  location: string;

  @IsDateString()
  date: Date;

  @IsString()
  start_time: string;

  @IsString()
  end_time: string;

  @IsString()
  summary: string;

  @IsOptional()
  @IsString()
  complete_note?: string;

  @IsOptional()
  @IsNumber()
  rating?: number;

  @IsUUID()
  user_one_id: string;

  @IsUUID()
  user_two_id: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  theme_ids?: number[];
}
