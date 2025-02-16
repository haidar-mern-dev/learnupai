import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ContentService {
  private httpClient = inject(HttpClient);

  constructor() {}

  onExtractContent(payload: object) {
    return this.httpClient.patch('api/content/parse', payload);
  }

  onGetExtractedContent(refIdOrContentId: string, learningPlanId = null) {
    if (learningPlanId === null) {
      return this.httpClient.get(`api/content/referenceId/${refIdOrContentId}`);
    } else {
      let payload = {
        learningPlanId: learningPlanId,
        contentId: refIdOrContentId,
      };
      return this.httpClient.post('api/learning-plan/content/access', payload);
    }
  }

  onGetContentListing(payload: object) {
    return this.httpClient.post('api/content/list/paginated', payload);
  }

  getUseCaseDataById() {
    return this.httpClient.get('assets/useCase.json');
  }

  onListentContent(payload) {
    return this.httpClient.post('api/content/artifact', payload);
  }
}
