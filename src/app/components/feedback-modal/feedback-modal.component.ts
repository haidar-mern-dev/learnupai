import { Component, EventEmitter, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../shared/http/analytics.service';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SortDialogComponent } from '../../shared/components/matdialogs/sortdialog.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';

@Component({
  selector: 'app-feedback-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxSkeletonLoaderModule],
  templateUrl: './feedback-modal.component.html',
  styleUrls: ['./feedback-modal.component.scss']
})
export class FeedbackModalComponent implements OnInit {
  searchTerm: string = '';
  sortOrder: 'asc' | 'desc' = 'desc';
  isLoading: boolean = false;
  feedbackDetails: any = null;

  constructor(
    private analyticsService: AnalyticsService,
    private dialog: MatDialog,
    private dialogRef: MatDialogRef<FeedbackModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { learningPlanId: string, organizationId: string }
  ) {}

  ngOnInit(): void {
    this.fetchFeedbackDetails();
  }

  onClose() {
    this.dialogRef.close();
  }

  fetchFeedbackDetails() {
    if (!this.data.learningPlanId || !this.data.organizationId) return;
    this.isLoading = true;
    this.analyticsService.getFeedbackDetailsWithSearchAndSort(
      this.data.organizationId,
      this.data.learningPlanId,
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

  openSortDialog(event: MouseEvent) {
    const buttonRect = (event.target as HTMLElement).getBoundingClientRect();
    const dialogRef = this.dialog.open(SortDialogComponent, {
      width: '220px',
      panelClass: 'sort-dialog-panel',
      position: {
        top: `${buttonRect.bottom + window.scrollY + 10}px`,
        left: `${buttonRect.left + window.scrollX - 200}px`
      }
    });

    dialogRef.afterClosed().subscribe((result: 'asc' | 'desc' | undefined) => {
      if (result) {
        this.sortOrder = result;
        this.fetchFeedbackDetails();
      }
    });
  }
} 