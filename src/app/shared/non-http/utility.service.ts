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
}
