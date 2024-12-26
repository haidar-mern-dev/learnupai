import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class OrganisationsService {
  private httpClient = inject(HttpClient);

  onGetOrganisationList(payload: object) {
    return this.httpClient.post('api/organization/list', payload);
  }

  onManageOrganisation(payload: object) {
    return this.httpClient.post('api/organization', payload);
  }
}
