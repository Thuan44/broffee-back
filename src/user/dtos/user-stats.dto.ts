import { IsNumber } from 'class-validator';

export class UserStatsDto {
  @IsNumber()
  total_coffees: number;

  @IsNumber()
  total_locations: number;

  @IsNumber()
  total_hours_spent: number;

  @IsNumber()
  total_themes: number;

  @IsNumber()
  average_rating: number;
}
