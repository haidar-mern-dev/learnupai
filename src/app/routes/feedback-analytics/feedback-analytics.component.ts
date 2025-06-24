import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeedbackModalComponent } from '../../components/feedback-modal/feedback-modal.component';
import { AnalyticsService } from '../../shared/http/analytics.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-feedback-analytics',
  standalone: true,
  imports: [CommonModule, FeedbackModalComponent, NgxSkeletonLoaderModule, FormsModule],
  templateUrl: './feedback-analytics.component.html',
  styleUrl: './feedback-analytics.component.scss'
})
export class FeedbackAnalyticsComponent implements OnInit {
  isModalOpen = false;
  isLoading = false;
  lastUpdate: Date | null = null;
  feedbackSummary: any = null;
  feedbackDetails: any = null;
  isDetailsLoading: boolean = false;
  isFilterCardVisible = false;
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

  constructor(private analyticsService: AnalyticsService) {}

  ngOnInit() {
    this.loadFeedbackSummary();
  }

  loadFeedbackSummary(filters: any = this.filters, search: string = this.searchTerm) {
    this.isLoading = true;
    this.analyticsService.getFeedbackSummaryWithFilters(filters, search).subscribe({
      next: (data: any) => {
        this.feedbackSummary = data?.payload || null;
        this.isLoading = false;
        this.lastUpdate = new Date();
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error fetching feedback summary:', err);
      }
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
    this.isDetailsLoading = true;
    this.analyticsService.getFeedbackDetails(learningPlanId).subscribe({
      next: (details: any) => {
        this.feedbackDetails = details?.payload || null;
        this.isModalOpen = true;
        this.isDetailsLoading = false;
      },
      error: (err) => {
        console.error('Error fetching feedback details:', err);
        this.isModalOpen = true; // Still open modal, but with no details
        this.isDetailsLoading = false;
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
  }

  toggleFilterCard(event: MouseEvent) {
    event.stopPropagation();
    this.isFilterCardVisible = !this.isFilterCardVisible;
  }

  applyFilters() {
    this.isFilterCardVisible = false;
    this.loadFeedbackSummary(this.filters, this.searchTerm);
  }

  onSearchChange() {
    this.loadFeedbackSummary(this.filters, this.searchTerm);
  }
}
