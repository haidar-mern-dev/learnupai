import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'capitalize',
})
export class CapitalizePipe implements PipeTransform {
  transform(value: string, allWords: boolean = false): string {
    if (!value) return '';

    if (allWords) {
      // Capitalize all words
      return value.replace(/\b\w/g, (char) => char.toUpperCase());
    } else {
      // Capitalize only the first letter of the sentence
      return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
    }
  }
}
