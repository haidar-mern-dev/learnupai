import { Injectable } from '@angular/core';
import { ROLES } from '../constants/roles';

@Injectable({
  providedIn: 'root',
})
export class UtilityService {
  constructor() {}

  getRoleLabel(value: string): string {
    const role = ROLES.find((role) => role.value === value);
    return role ? role.label : value;
  }

  onGetReadTime(wordsCount: number) {
    return Math.ceil(wordsCount / 200) + ' min';
  }

  onGetFormattedContentType(type: string) {
    switch (type) {
      case 'ARTICLE':
        return 'Article';
      default:
        return 'Articlet';
    }
  }
}
