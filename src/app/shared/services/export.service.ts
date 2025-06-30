import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ExportFormat } from '../components/export-dropdown/export-dropdown.component';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  private httpClient = inject(HttpClient);
  private organizationId = JSON.parse(
    localStorage.getItem('organisationDetails')
  ).id;

  /**
   * Generic method to export data from any endpoint
   * @param endpoint The API endpoint path (without base URL)
   * @param format Export format (CSV, PDF)
   * @param filters Optional filters to apply
   * @param search Optional search term
   * @returns Observable with the file blob and headers
   */
  exportData(
    endpoint: string,
    format: string,
    filters: any = {},
    search: string = ''
  ): Observable<any> {
    const params: any = { ...filters, format: format.toLowerCase() };
    if (search) params.search = search;

    // Remove empty/null params
    Object.keys(params).forEach((key) => {
      if (
        params[key] === null ||
        params[key] === '' ||
        params[key] === undefined
      ) {
        delete params[key];
      }
    });

    return this.httpClient.get(endpoint, {
      params,
      responseType: 'blob',
      observe: 'response',
    });
  }

  /**
   * Export individual progress data
   */
  exportIndividualProgress(
    format: string,
    filters: any = {},
    search: string = ''
  ): Observable<any> {
    const endpoint = `api/analytics/individual-progress/${this.organizationId}/export`;
    return this.exportData(endpoint, format, filters, search);
  }

  /**
   * Export feedback summary data
   */
  exportFeedbackSummary(
    format: string,
    filters: any = {},
    search: string = ''
  ): Observable<any> {
    const endpoint = `api/analytics/feedback-summary/${this.organizationId}/export`;
    return this.exportData(endpoint, format, filters, search);
  }

  /**
   * Export learning plan analytics data
   */
  exportLearningPlanAnalytics(
    format: string,
    filters: any = {},
    search: string = ''
  ): Observable<any> {
    const endpoint = `api/analytics/learning-plan-analytics/${this.organizationId}/export`;
    return this.exportData(endpoint, format, filters, search);
  }

  /**
   * Export reports data
   */
  exportReports(
    format: string,
    filters: any = {},
    search: string = ''
  ): Observable<any> {
    const endpoint = `api/analytics/available-reports/${this.organizationId}/export`;
    return this.exportData(endpoint, format, filters, search);
  }

  /**
   * Process the export response and trigger a file download
   * @param response HTTP response with blob data
   * @param format Export format
   * @param defaultFilename Default filename if not provided in response headers
   */
  downloadExportedFile(
    response: any,
    format: ExportFormat,
    defaultFilename: string = 'exported-data'
  ): void {
    const contentDisposition =
      response.headers.get('content-disposition') || '';
    let filename = defaultFilename;

    // Try to extract filename from content-disposition header
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(contentDisposition);
    if (matches != null && matches[1]) {
      filename = matches[1].replace(/['"]/g, '');
    }

    // Add appropriate extension if not included
    if (!filename.includes('.')) {
      switch (format) {
        case 'CSV':
          filename += '.csv';
          break;
        case 'PDF':
          filename += '.pdf';
          break;
      }
    }

    // Create blob with appropriate MIME type
    const blob = new Blob([response.body], {
      type: format === 'CSV' ? 'text/csv' : 'application/pdf',
    });

    // Create download link and trigger click
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
