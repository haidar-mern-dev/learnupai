import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AnalyticsService } from '../../shared/http/analytics.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-feedback-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './feedback-modal.component.html',
  styleUrls: ['./feedback-modal.component.scss']
})
export class FeedbackModalComponent implements OnChanges, OnDestroy {
  @Input() isOpen = false;
  @Input() feedbackDetails: any = null;
  @Input() learningPlanId: string = '';
  @Input() organizationId: string = '';
  @Output() closeModal = new EventEmitter<void>();

  searchTerm: string = '';
  sortOrder: 'asc' | 'desc' = 'desc';
  isLoading: boolean = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private analyticsService: AnalyticsService
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen']) {
      if (isPlatformBrowser(this.platformId)) {
        if (this.isOpen) {
          document.body.classList.add('modal-open');
          if (this.learningPlanId && this.organizationId) {
            this.fetchFeedbackDetails();
          }
        } else {
          document.body.classList.remove('modal-open');
        }
      }
    }
    if (changes['learningPlanId'] && this.isOpen) {
      this.fetchFeedbackDetails();
    }
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId)) {
      document.body.classList.remove('modal-open');
    }
  }

  onClose() {
    this.closeModal.emit();
  }

  fetchFeedbackDetails() {
    if (!this.learningPlanId || !this.organizationId) return;
    this.isLoading = true;
    this.analyticsService.getFeedbackDetailsWithSearchAndSort(
      this.organizationId,
      this.learningPlanId,
      this.searchTerm,
      this.sortOrder
    ).subscribe({
      next: (details: any) => {
        this.feedbackDetails = details?.payload || null;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.feedbackDetails = null;
        console.error('Error fetching feedback details:', err);
      }
    });
  }

  onSearchChange(term: string) {
    this.searchTerm = term;
    this.fetchFeedbackDetails();
  }

  onSortChange(orderOrEvent: any) {
    let order: 'asc' | 'desc';
    if (typeof orderOrEvent === 'string') {
      order = orderOrEvent as 'asc' | 'desc';
    } else if (orderOrEvent && orderOrEvent.target && typeof orderOrEvent.target.value === 'string') {
      order = orderOrEvent.target.value as 'asc' | 'desc';
    } else {
      order = 'desc';
    }
    this.sortOrder = order;
    this.fetchFeedbackDetails();
  }
} 