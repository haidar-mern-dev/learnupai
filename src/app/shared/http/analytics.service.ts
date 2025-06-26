import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private httpClient = inject(HttpClient);
  private baseUrl = 'https://whpxdtrd-3000.inc1.devtunnels.ms';

  getTeamOverview(organizationId: string) {
    return this.httpClient.get(`api/analytics/real-time-metrics/${organizationId}`);
  }

  getIndividualProgress() {
    const organizationId = '6848444ffc59ea162fc5c585';
    return this.httpClient.get(`api/analytics/individual-progress/${organizationId}`);
  }

  getIndividualUserProgress(userId: string) {
    const organizationId = '6848444ffc59ea162fc5c585';
    return this.httpClient.get(`api/analytics/individual-progress/${organizationId}/user/${userId}`);
  }

  getFeedbackSummary() {
    const organizationId = '6848444ffc59ea162fc5c585';
    return this.httpClient.get(`api/analytics/feedback-summary/${organizationId}`);
  }

  getFeedbackDetails(learningPlanId: string) {
    const organizationId = '6848444ffc59ea162fc5c585';
    return this.httpClient.get(`api/analytics/feedback-details/${organizationId}/${learningPlanId}`);
  }

  getLearningPlanAnalytics(organizationId: string, learningPlanId: string) {
    return this.httpClient.get(`api/analytics/learning-plan-analytics/${organizationId}?learningPlanId=${learningPlanId}`);
  }

  getFeedbackSummaryWithFilters(filters: any = {}, search: string = '') {
    const organizationId = '6848444ffc59ea162fc5c585';
    const params: any = { ...filters };
    if (search) params.search = search;
    // Remove empty/null params
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === '' || params[key] === undefined) {
        delete params[key];
      }
    });
    return this.httpClient.get(`api/analytics/feedback-summary/${organizationId}`, { params });
  }

  getIndividualProgressWithFilters(filters: any = {}, search: string = '') {
    const organizationId = '6848444ffc59ea162fc5c585';
    const params: any = { ...filters };
    if (search) params.search = search;
    // Remove empty/null params
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === '' || params[key] === undefined) {
        delete params[key];
      }
    });
    return this.httpClient.get(`api/analytics/individual-progress/${organizationId}`, { params });
  }

  getReports(organizationId: string) {
    return this.httpClient.get(`api/analytics/reports/${organizationId}`);
  }

  getReportsWithFilters(organizationId: string, filters: any = {}, search: string = '') {
    const params: any = { ...filters };
    if (search) params.search = search;
    // Remove empty/null params
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === '' || params[key] === undefined) {
        delete params[key];
      }
    });
    return this.httpClient.get(`api/analytics/reports/${organizationId}`, { params });
  }

  getFeedbackDetailsWithSearchAndSort(organizationId: string, learningPlanId: string, search: string = '', sortOrder: 'asc' | 'desc' = 'desc') {
    const params: any = {};
    if (search) params.search = search;
    if (sortOrder) params.sortOrder = sortOrder;
    // Remove empty/null params
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === '' || params[key] === undefined) {
        delete params[key];
      }
    });
    return this.httpClient.get(`api/analytics/feedback-details/${organizationId}/${learningPlanId}`, { params });
  }

  getLearningPlanAnalyticsWithFilters(organizationId: string, learningPlanId: string, filters: any = {}, search: string = '') {
    const params: any = { ...filters, learningPlanId };
    if (search) params.search = search;
    // Remove empty/null params
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === '' || params[key] === undefined) {
        delete params[key];
      }
    });
    return this.httpClient.get(`api/analytics/learning-plan-analytics/${organizationId}`, { params });
  }

  patchScheduleSettings(organizationId: string, payload: any) {
    return this.httpClient.patch(`api/analytics/schedule-settings/${organizationId}`, payload);
  }
} 