import { UUID } from 'crypto';

export class UpdateCoffeeParamsDto {
  location: string;
  date: Date;
  start_time: string;
  end_time: string;
  summary: string;
  complete_note: string;
  rating: number;
  user_one_id: UUID;
  user_two_id: UUID;
}
