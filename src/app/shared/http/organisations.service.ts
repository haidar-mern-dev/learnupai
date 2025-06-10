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
    if (payload['id']) {
      return this.httpClient.patch('api/organization', payload);
    } else {
      return this.httpClient.post('api/organization', payload);
    }
  }

  onManageUser(payload: object) {
    if (payload['id']) {
      return this.httpClient.patch('api/user', payload);
    } else {
      return this.httpClient.post('api/user', payload);
    }
  }

  onGetUserList(payload: object) {
    return this.httpClient.post('api/organization/users/paginated', payload);
  }

  onGetUserListForDropdown(payload: object) {
    return this.httpClient.post('api/organization/users/list', payload);
  }

  onManageTeam(payload: object) {
    if (payload['id']) {
      return this.httpClient.patch('api/team/', payload);
    } else {
      return this.httpClient.post('api/team/', payload);
    }
  }

  onGetTeamList(payload: object) {
    return this.httpClient.post('api/team/list', payload);
  }

  onAddUsersToTeam(payload: object) {
    return this.httpClient.post('api/team/user', payload);
  }

  onGetTeamDetailsById(teamId) {
    return this.httpClient.get(`api/team/id/${teamId}`);
  }

  getUserImportTemplate() {
    return this.httpClient.get('api/user/import/template', {
      responseType: 'blob',
    });
  }

  importUsersCSV(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.httpClient.post('api/user/import', formData);
  }

  onDeleteUser(userId: string) {
    return this.httpClient.delete(`api/user/id/${userId}`);
  }

  onDeleteTeam(teamId: string) {
    return this.httpClient.delete(`api/team/id/${teamId}`);
  }
}
