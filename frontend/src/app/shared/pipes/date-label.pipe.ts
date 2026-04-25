import { formatDate } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dateLabel',
  standalone: true,
})
export class DateLabelPipe implements PipeTransform {
  transform(value: string | undefined): string {
    if (!value) {
      return 'No date';
    }

    return formatDate(value, 'MMM d', 'en-US');
  }
}
