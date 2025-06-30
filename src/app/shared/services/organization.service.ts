import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class OrganizationService {
  private readonly organizationId = '6848444ffc59ea162fc5c585';

  getOrganizationId(): string {
    return this.organizationId;
  }
} 