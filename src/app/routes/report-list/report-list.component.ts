import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../shared/http/analytics.service';
import { FormsModule } from '@angular/forms';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ExportDropdownComponent, ExportFormat } from '../../shared/components/export-dropdown/export-dropdown.component';
import { ExportService } from '../../shared/services/export.service';

@Component({
  selector: 'app-report-list',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxSkeletonLoaderModule, ExportDropdownComponent],
  templateUrl: './report-list.component.html',
  styleUrls: ['./report-list.component.scss']
})
export class ReportListComponent implements OnInit {
  isScheduleCardVisible = false;
  isFilterCardVisible = false;
  isLoading: boolean = false;
  searchTerm: string = '';
  filters: any = {
    type: '',
    status: '',
    frequency: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: 20,
  };
  reports: any[] = [];
  noReports = false;
  organizationId = '6848444ffc59ea162fc5c585';

  constructor(private analyticsService: AnalyticsService, private exportService: ExportService) {}

  ngOnInit() {
    this.loadReports();
  }

  loadReports(filters: any = this.filters, search: string = this.searchTerm) {
    this.isLoading = true;
    this.analyticsService.getReportsWithFilters(this.organizationId, filters, search).subscribe({
      next: (res: any) => {
        const payload = res.payload || res;
        this.reports = payload.reports || [];
        this.noReports = this.reports.length === 0;
        this.isLoading = false;
      },
      error: (err) => {
        this.noReports = true;
        this.isLoading = false;
        console.error('Error fetching reports:', err);
      }
    });
  }

  refreshPage() {
    this.loadReports(this.filters, this.searchTerm);
  }

  applyFilters() {
    this.isFilterCardVisible = false;
    this.loadReports(this.filters, this.searchTerm);
  }

  onSearchChange() {
    this.loadReports(this.filters, this.searchTerm);
  }

  toggleFilterCard(event: MouseEvent) {
    event.stopPropagation();
    this.isFilterCardVisible = !this.isFilterCardVisible;
  }

  handleExport(format: ExportFormat) {
    this.exportService.exportFeedbackSummary(format.toLowerCase(), this.filters, this.searchTerm).subscribe({
      next: (response: any) => {
        this.exportService.downloadExportedFile(response, format, 'feedback-summary-export');
      },
      error: (err) => {
        console.error('Error exporting data:', err);
      }
    });
    
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const filterCard = document.getElementById('filterCard');
    const addFiltersBtn = target.closest('.add-filters-btn');
    if (filterCard && !filterCard.contains(target) && !addFiltersBtn) {
      this.isFilterCardVisible = false;
    }
    const scheduleCard = document.getElementById('scheduleCard');
    const exportBtn = target.closest('.export-btn');
    if (scheduleCard && !scheduleCard.contains(target) && !exportBtn) {
      this.isScheduleCardVisible = false;
    }
  }

  toggleScheduleCard(event: MouseEvent) {
    event.stopPropagation();
    this.isScheduleCardVisible = !this.isScheduleCardVisible;
  }
}
