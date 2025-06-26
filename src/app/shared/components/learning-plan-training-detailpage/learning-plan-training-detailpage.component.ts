import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../http/analytics.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { FormsModule } from '@angular/forms';
import { HostListener } from '@angular/core';

@Component({
  selector: 'app-learning-plan-training-detailpage',
  standalone: true,
  imports: [CommonModule, NgxSkeletonLoaderModule, FormsModule],
  templateUrl: './learning-plan-training-detailpage.component.html',
  styleUrls: ['./learning-plan-training-detailpage.component.scss']
})
export class LearningPlanTrainingDetailpageComponent implements OnInit {
  public showLegendCard = false;
  public isLoading = true;
  public title = '';
  public members: any[] = [];

  // Filter/search additions
  public isFilterCardVisible = false;
  public searchTerm: string = '';
  public filters: any = {
    status: '',
    sortBy: '',
    sortOrder: 'asc',
    page: 1,
    limit: 20,
  };

  constructor(
    private analyticsService: AnalyticsService,
    private dialogRef: MatDialogRef<LearningPlanTrainingDetailpageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { learningPlanId: string }
  ) {}

  ngOnInit(): void {
    this.loadLearningPlanAnalytics();
  }

  loadLearningPlanAnalytics(filters: any = this.filters, search: string = this.searchTerm) {
    const orgDetails = JSON.parse(localStorage.getItem('organisationDetails'));
    const orgId = orgDetails?.id;
    if (orgId && this.data.learningPlanId) {
      this.isLoading = true;
      this.analyticsService.getLearningPlanAnalyticsWithFilters(orgId, this.data.learningPlanId, filters, search).subscribe({
        next: (res: any) => {
          const info = res?.payload?.overview?.learningPlanInfo;
          this.title = info?.title || '';
          this.members = (info?.members || []).map((m: any) => ({
            courseName: m.userName,
            courseDueDate: '-',
            completionDate: m.lastUpdated ? m.lastUpdated.split('T')[0] : '-',
            courseStatus: m.status,
            courseScore: '-',
            feedbackGiven: 'N/A',
          }));
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
    } else {
      this.isLoading = false;
    }
  }

  applyFilters() {
    this.isFilterCardVisible = false;
    this.loadLearningPlanAnalytics(this.filters, this.searchTerm);
  }

  onSearchChange() {
    this.loadLearningPlanAnalytics(this.filters, this.searchTerm);
  }

  toggleFilterCard(event: MouseEvent) {
    event.stopPropagation();
    this.isFilterCardVisible = !this.isFilterCardVisible;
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

  toggleLegend(event?: MouseEvent): void {
    event?.stopPropagation();
    this.showLegendCard = !this.showLegendCard;
  }

  closeLegend(): void {
    this.showLegendCard = false;
    this.dialogRef.close();
  }

  resetFilters() {
    this.filters = {
      status: '',
      sortBy: '',
      sortOrder: 'asc',
      page: 1,
      limit: 20,
    };
    this.searchTerm = '';
    this.isFilterCardVisible = false;
    this.loadLearningPlanAnalytics(this.filters, this.searchTerm);
  }
}
