import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

@Injectable()
export class ParseFormDataPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (!value) return value;

    const parsed = { ...value };

    if (parsed.rating) parsed.rating = Number(parsed.rating);

    if (parsed['theme_ids[]']) {
      parsed.theme_ids = Array.isArray(parsed['theme_ids[]'])
        ? parsed['theme_ids[]'].map((v) => Number(v))
        : [Number(parsed['theme_ids[]'])];
      delete parsed['theme_ids[]'];
    }

    return parsed;
  }
}
