import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../shared/http/analytics.service';
import { FormsModule } from '@angular/forms';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import {
  ExportDropdownComponent,
  ExportFormat,
} from '../../shared/components/export-dropdown/export-dropdown.component';
import { ExportService } from '../../shared/services/export.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { OrganisationsService } from '../../shared/http/organisations.service';
import { OrganizationService } from '../../shared/services/organization.service';

@Component({
  selector: 'app-report-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NgxSkeletonLoaderModule,
    ExportDropdownComponent,
    MatTooltipModule,
    MatSelectModule,
  ],
  templateUrl: './report-list.component.html',
  styleUrls: ['./report-list.component.scss'],
})
export class ReportListComponent implements OnInit {
  isFilterCardVisible = false;
  isLoading: boolean = false;
  searchTerm: string = '';
  filters: any = {
    type: '',
    status: '',
    frequency: '',
    sortBy: '',
    sortOrder: '',
    page: null,
    limit: null,
  };
  reports: any[] = [];
  noReports = false;
  organizationId = null;

  // Schedule modal form state
  scheduleForm = {
    frequency: 'weekly', // or 'daily', 'monthly'
    time: '11:00',
    timezone: 'CST',
    dayOfWeek: [1, 3, 5], // Example: Monday, Wednesday, Friday
    dayOfMonth: 15,
    recipients: ['user@example.com'],
    selectedReports: ['individual-progress', 'team-performance'],
  };

  isScheduleCardVisible = false;

  selectedReports: any[] = [];
  allSelected: boolean = false;

  constructor(
    private analyticsService: AnalyticsService,
    private exportService: ExportService,
    private organizationService: OrganizationService
  ) {
    this.organizationId = this.organizationService.getOrganizationId();
  }

  ngOnInit() {
    this.loadReports({});
  }

  loadReports(filters: any = this.filters, search: string = this.searchTerm) {
    this.isLoading = true;
    this.analyticsService
      .getReportsWithFilters(this.organizationId, filters, search)
      .subscribe({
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
        },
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
    this.exportService
      .exportFeedbackSummary(
        format.toLowerCase(),
        this.filters,
        this.searchTerm
      )
      .subscribe({
        next: (response: any) => {
          this.exportService.downloadExportedFile(
            response,
            format,
            'feedback-summary-export'
          );
        },
        error: (err) => {
          console.error('Error exporting data:', err);
        },
      });
  }

  toggleScheduleCard(event: MouseEvent) {
    event.stopPropagation();
    this.isScheduleCardVisible = !this.isScheduleCardVisible;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;

    // If click is inside a Material overlay (e.g., mat-select dropdown), do nothing
    if (target.closest('.cdk-overlay-container')) {
      return;
    }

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

  saveScheduleSettings() {
    // Build the schedule object based on frequency
    const schedule: any = {
      frequency: this.scheduleForm.frequency,
      time: this.scheduleForm.time,
      timezone: this.scheduleForm.timezone,
      recipients: this.scheduleForm.recipients,
    };

    if (this.scheduleForm.frequency === 'weekly') {
      schedule.dayOfWeek = this.scheduleForm.dayOfWeek;
    } else if (this.scheduleForm.frequency === 'monthly') {
      schedule.dayOfMonth = this.scheduleForm.dayOfMonth;
    }

    const payload = {
      schedule,
      selectedReports: this.scheduleForm.selectedReports,
    };

    this.analyticsService
      .patchScheduleSettings(this.organizationId, payload)
      .subscribe({
        next: () => {
          this.isScheduleCardVisible = false;
        },
        error: (err) => {
          console.error('Failed to save schedule settings', err);
        },
      });
  }

  onFrequencyChange() {
    if (this.scheduleForm.frequency === 'weekly') {
      this.scheduleForm.dayOfMonth = null;
    } else if (this.scheduleForm.frequency === 'monthly') {
      this.scheduleForm.dayOfWeek = [];
    } else {
      this.scheduleForm.dayOfWeek = [];
      this.scheduleForm.dayOfMonth = null;
    }
  }

  get scheduleDayNames(): string {
    if (!this.scheduleForm.dayOfWeek || !this.scheduleForm.dayOfWeek.length)
      return '';
    const days = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    return this.scheduleForm.dayOfWeek.map((d: number) => days[d]).join(', ');
  }

  resetFilters() {
    this.filters = {
      type: '',
      status: '',
      frequency: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
      limit: 20,
    };
    this.searchTerm = '';
    this.isFilterCardVisible = false;
    this.loadReports(this.filters, this.searchTerm);
  }

  toggleSelectAll() {
    if (this.allSelected) {
      this.selectedReports = [];
      this.allSelected = false;
    } else {
      this.selectedReports = this.reports.map((r) => r);
      this.allSelected = true;
    }
  }

  toggleRowSelection(report: any, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.selectedReports.push(report);
    } else {
      this.selectedReports = this.selectedReports.filter((r) => r !== report);
    }
    this.allSelected = this.selectedReports.length === this.reports.length;
  }

  isRowSelected(report: any): boolean {
    return this.selectedReports.includes(report);
  }
}
