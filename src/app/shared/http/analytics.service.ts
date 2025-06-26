import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { OrganizationService } from '../services/organization.service';

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private httpClient = inject(HttpClient);
  private organizationService = inject(OrganizationService);

  getTeamOverview(organizationId: string) {
    return this.httpClient.get(`api/analytics/real-time-metrics/${organizationId}`);
  }

  getIndividualProgress() {
    const organizationId = this.organizationService.getOrganizationId();
    return this.httpClient.get(`api/analytics/individual-progress/${organizationId}`);
  }

  getIndividualUserProgress(userId: string) {
    const organizationId = this.organizationService.getOrganizationId();
    return this.httpClient.get(`api/analytics/individual-progress/${organizationId}/user/${userId}`);
  }

  getFeedbackSummary() {
    const organizationId = this.organizationService.getOrganizationId();
    return this.httpClient.get(`api/analytics/feedback-summary/${organizationId}`);
  }

  getFeedbackDetails(learningPlanId: string) {
    const organizationId = this.organizationService.getOrganizationId();
    return this.httpClient.get(`api/analytics/feedback-details/${organizationId}/${learningPlanId}`);
  }

  getLearningPlanAnalytics( learningPlanId: string) {
    return this.httpClient.get(`api/analytics/learning-plan-analytics/${this.organizationService.getOrganizationId()}?learningPlanId=${learningPlanId}`);
  }

  getFeedbackSummaryWithFilters(filters: any = {}, search: string = '') {
    const organizationId = this.organizationService.getOrganizationId();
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
    const organizationId = this.organizationService.getOrganizationId();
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

  getLearningPlanAnalyticsWithFilters( learningPlanId: string, filters: any = {}, search: string = '') {
    const params: any = { ...filters, learningPlanId };
    if (search) params.search = search;
    // Remove empty/null params
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === '' || params[key] === undefined) {
        delete params[key];
      }
    });
    return this.httpClient.get(`api/analytics/learning-plan-analytics/${this.organizationService.getOrganizationId()}`, { params });
  }

  patchScheduleSettings(organizationId: string, payload: any) {
    return this.httpClient.patch(`api/analytics/schedule-settings/${organizationId}`, payload);
  }
} 