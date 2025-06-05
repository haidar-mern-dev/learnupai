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

  onGetNotepadDetails(id) {
    return this.httpClient.get(`api/notepad/id/${id}/notes`);
  }

  onGetNotepadList(payload: object) {
    return this.httpClient.post('api/notepad/list', payload);
  }

  onAddNewNotepad(payload: object) {
    return this.httpClient.post('api/notepad', payload);
  }

  onUpdateNotepad(payload: object) {
    return this.httpClient.patch('api/notepad', payload);
  }

  getUseCaseDataById() {
    return this.httpClient.get('assets/useCase.json');
  }

  onListentContent(payload: object) {
    return this.httpClient.post('api/content/artifact', payload);
  }

  onSubmitContentFeedback(payload: object) {
    return this.httpClient.post('api/content/feedback', payload);
  }

  onAddContentToLP(payload: object) {
    return this.httpClient.post('api/learning-plan/content', payload);
  }

  onImproveContent(payload: any) {
    return this.httpClient.patch('api/content/replace', payload);
  }
}
