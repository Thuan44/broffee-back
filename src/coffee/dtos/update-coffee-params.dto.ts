export class UpdateCoffeeParamsDto {
  title: string;
  location: string;
  date: Date;
  start_time: string;
  end_time: string;
  summary: string;
  user_one_id: string;
  user_two_id: string;
  complete_note?: string;
  rating?: number;
  theme_ids?: number[];
}
