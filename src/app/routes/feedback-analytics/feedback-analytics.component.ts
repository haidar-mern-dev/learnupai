import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeedbackModalComponent } from '../../components/feedback-modal/feedback-modal.component';
import { AnalyticsService } from '../../shared/http/analytics.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { FormsModule } from '@angular/forms';
import {
  ExportDropdownComponent,
  ExportFormat,
} from '../../shared/components/export-dropdown/export-dropdown.component';
import { ExportService } from '../../shared/services/export.service';
import { MatDialog } from '@angular/material/dialog';
import { SortDialogComponent } from '../../shared/components/matdialogs/sortdialog.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-feedback-analytics',
  standalone: true,
  imports: [
    CommonModule,
    FeedbackModalComponent,
    NgxSkeletonLoaderModule,
    FormsModule,
    ExportDropdownComponent,
    MatTooltipModule,
  ],
  templateUrl: './feedback-analytics.component.html',
  styleUrl: './feedback-analytics.component.scss',
})
export class FeedbackAnalyticsComponent implements OnInit {
  isModalOpen = false;
  isLoading = false;
  lastUpdate: Date | null = null;
  feedbackSummary: any = null;
  isDetailsLoading: boolean = false;
  isFilterCardVisible = false;
  isSortPopupVisible = false;
  filters: any = {
    minParticipants: null,
    maxParticipants: null,
    minFeedbacks: null,
    maxFeedbacks: null,
    minRating: null,
    maxRating: null,
    dateFrom: '',
    dateTo: '',
    sortBy: '',
    sortOrder: 'asc',
  };
  searchTerm: string = '';

  constructor(
    private analyticsService: AnalyticsService,
    private exportService: ExportService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadFeedbackSummary();
  }

  loadFeedbackSummary(
    filters: any = this.filters,
    search: string = this.searchTerm
  ) {
    this.isLoading = true;
    this.analyticsService
      .getFeedbackSummaryWithFilters(filters, search)
      .subscribe({
        next: (data: any) => {
          this.feedbackSummary = data?.payload || null;
          this.isLoading = false;
          this.lastUpdate = new Date();
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Error fetching feedback summary:', err);
        },
      });
  }

  refreshPage() {
    this.loadFeedbackSummary();
  }

  openModal() {
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  openModalWithDetails(learningPlanId: string) {
    const orgDetails = JSON.parse(localStorage.getItem('organisationDetails'));
    const orgId = orgDetails?.id; // fallback if needed
    this.dialog.open(FeedbackModalComponent, {
      data: { learningPlanId, organizationId: orgId },
      width: '900px',
      panelClass: 'feedback-modal-panel',
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;

    // Handle filter card closing
    const filterCard = document.getElementById('filterCard');
    const addFiltersBtn = target.closest('.add-filters-btn');
    const sortContainer = target.closest('.sort-container');
    if (filterCard && !filterCard.contains(target) && !addFiltersBtn) {
      this.isFilterCardVisible = false;
    }
    if (!sortContainer) {
      this.isSortPopupVisible = false;
    }
  }

  toggleFilterCard(event: MouseEvent) {
    event.stopPropagation();
    this.isFilterCardVisible = !this.isFilterCardVisible;
  }

  openSortDialog(event: MouseEvent) {
    const buttonRect = (event.target as HTMLElement).getBoundingClientRect();
    const dialogRef = this.dialog.open(SortDialogComponent, {
      width: '220px',
      panelClass: 'sort-dialog-panel',
      position: {
        top: `${buttonRect.bottom + window.scrollY + 10}px`,
        left: `${buttonRect.left + window.scrollX - 200}px`,
      },
    });

    dialogRef.afterClosed().subscribe((result: 'asc' | 'desc' | undefined) => {
      if (result) {
        this.filters.sortOrder = result;
        this.loadFeedbackSummary(this.filters, this.searchTerm);
      }
    });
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

  applyFilters() {
    this.isFilterCardVisible = false;
    this.loadFeedbackSummary(this.filters, this.searchTerm);
  }

  onSearchChange() {
    this.loadFeedbackSummary(this.filters, this.searchTerm);
  }

  resetFilters() {
    this.filters = {
      minParticipants: null,
      maxParticipants: null,
      minFeedbacks: null,
      maxFeedbacks: null,
      minRating: null,
      maxRating: null,
      dateFrom: '',
      dateTo: '',
      sortBy: '',
      sortOrder: 'asc',
    };
    this.searchTerm = '';
    this.isFilterCardVisible = false;
    this.loadFeedbackSummary(this.filters, this.searchTerm);
  }
}
