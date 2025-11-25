import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  IsUUID,
  IsDateString,
} from 'class-validator';

export class CreateCoffeeParams {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsDateString()
  @IsNotEmpty()
  date: Date;

  @IsString()
  @IsNotEmpty()
  start_time: string;

  @IsString()
  @IsNotEmpty()
  end_time: string;

  @IsString()
  @IsNotEmpty()
  summary: string;

  @IsUUID()
  @IsNotEmpty()
  user_one_id: string;

  @IsUUID()
  @IsNotEmpty()
  user_two_id: string;

  @IsOptional()
  @IsString()
  complete_note?: string;

  @IsOptional()
  @IsNumber()
  rating?: number;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  theme_ids?: number[];

  @IsOptional()
  @IsString()
  image?: string;
}
