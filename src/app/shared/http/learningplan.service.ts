import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LearningplanService {
  private httpClient = inject(HttpClient);

  constructor() {}

  onGetLearningPlanCandidates(payload: object) {
    return this.httpClient.post('api/learning-plan/candidates', payload);
  }

  onCreateLearningPlan(payload: object) {
    return this.httpClient.post('api/learning-plan', payload);
  }

  onCreateLearningPlanWithFiles(formData: FormData) {
    return this.httpClient.post('api/learning-plan/doc', formData);
  }

  onGetLearningPlans(queryStrings: string) {
    return this.httpClient.get('api/learning-plan/list' + queryStrings);
  }

  onGetPersonalLearningPlans(payload: object) {
    return this.httpClient.post(
      '/api/learning-plan/personal/list/paginated',
      payload
    );
  }

  onGetLearningPlanDetails(learningPlanId: string) {
    return this.httpClient.get(`api/learning-plan/id/${learningPlanId}`);
  }

  onApproveRejectLearningPlanContent(payload: object) {
    return this.httpClient.patch('api/learning-plan/content/approve', payload);
  }

  onRejectReplaceLearningPlanContent(payload: object) {
    return this.httpClient.post('api/learning-plan/content/replace', payload);
  }

  onApproveLearningPlan(payload: object) {
    return this.httpClient.post('api/learning-plan/approve', payload);
  }

  onApprovePersonalLearningPlan(payload: object) {
    return this.httpClient.post('api/learning-plan/personal/approve', payload);
  }

  onPauseUnpause(payload: object, type: string) {
    let typeData = 'pause';
    if (type === 'paused') {
      typeData = 'unpause';
    } else {
      typeData = 'pause';
    }
    return this.httpClient.patch('/api/learning-plan/' + typeData, payload);
  }

  onGetExistingAudienceOfLearningPlan(learningPlanId: string) {
    return this.httpClient.get(
      `api/learning-plan/id/${learningPlanId}/audience`
    );
  }

  onAddRemoveAudience(payload: object) {
    return this.httpClient.patch('api/learning-plan/audience', payload);
  }

  onRemoveLearningPlan(learningPlanId: string) {
    return this.httpClient.delete(`api/learning-plan/id/${learningPlanId}`);
  }

  onGenerateQuiz(payload: object) {
    return this.httpClient.post('api/quiz/learning-plan-content', payload);
  }

  onPreviewQuiz(learningPlanContentId: string) {
    return this.httpClient.get(
      `api/quiz/learning-plan-content/id/${learningPlanContentId}/quiz`
    );
  }

  onSubmitQuiz(payload: object) {
    return this.httpClient.post('api/quiz/content-mcq/submit', payload);
  }

  onCheckIfAnyLPExist() {
    return this.httpClient.get('api/learning-plan/count');
  }

  onMarkAsDone(payload: object) {
    return this.httpClient.patch('api/content/progress', payload);
  }

  onCloneLearningPlan(payload: object) {
    return this.httpClient.post('api/learning-plan/clone', payload);
  }

  onExportScorm(learningPlanId: string): Observable<Blob> {
    const payload = { learningPlanId: learningPlanId };
    // Define the headers
    const headers = new HttpHeaders({
      Accept: 'application/zip', // Set the Accept header
    });

    // Make the POST request with payload, headers, and responseType
    return this.httpClient.post('api/learning-plan/export/scorm', payload, {
      headers: headers, // Pass the defined headers
      responseType: 'blob', // Still expect a Blob response
    });
  }

  onExportPDF(learningPlanId: string): Observable<Blob> {
    const payload = { learningPlanId: learningPlanId };
    // Define the headers
    const headers = new HttpHeaders({
      Accept: 'application/pdf', // Set the Accept header
    });

    // Make the POST request with payload, headers, and responseType
    return this.httpClient.post('api/learning-plan/export/pdf', payload, {
      headers: headers, // Pass the defined headers
      responseType: 'blob', // Still expect a Blob response
    });
  }

  onExportXAPI(learningPlanId: string): Observable<Blob> {
    const payload = { learningPlanId: learningPlanId };
    // Define the headers
    const headers = new HttpHeaders({
      Accept: 'application/zip', // Set the Accept header for zip file
    });

    // Make the POST request with payload, headers, and responseType
    return this.httpClient.post('api/learning-plan/export/xapi', payload, {
      headers: headers, // Pass the defined headers
      responseType: 'blob', // Expect a Blob response
    });
  }

  onUpdateLPAIContent(payload: object) {
    return this.httpClient.put('api/content/ai', payload);
  }

  onToggleSummaryVisiblity(payload: object) {
    return this.httpClient.patch('api/learning-plan', payload);
  }

  onSetDueDateToLPContent(payload: object) {
    return this.httpClient.patch('api/learning-plan/content/due', payload);
  }

  onReorderLPContents(payload: object) {
    return this.httpClient.post('api/learning-plan/content/order', payload);
  }

  onDeleteLearningPlanContents(payload: object) {
    return this.httpClient.patch('api/learning-plan/content/delete', payload);
  }

  onGenerateLearningPlanContent(payload: object, kind: string) {
    if (kind === 'TEXT') {
      return this.httpClient.post('api/learning-plan/content/text', payload);
    } else if (kind === 'FLASH_CARD') {
      return this.httpClient.post(
        'api/learning-plan/content/flashcard',
        payload
      );
    } else {
      return this.httpClient.post('api/learning-plan/content/text', payload);
    }
  }

  onCreateLearningPlanContentSectionOutline(payload: object) {
    return this.httpClient.post('api/learning-plan/content', payload);
  }
}
