import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class OrganizationService {
  private platformId = inject(PLATFORM_ID);

  private readonly organizationId = isPlatformBrowser(this.platformId)
    ? JSON.parse(localStorage.getItem('organisationDetails')).id
    : null;

  getOrganizationId(): string {
    return this.organizationId;
  }
}
