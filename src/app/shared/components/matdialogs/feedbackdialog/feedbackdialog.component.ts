import { Component, inject, Inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { BarRatingModule } from 'ngx-bar-rating';
import { ContentService } from '../../../http/content.service';

@Component({
  selector: 'app-feedbackdialog',
  standalone: true,
  imports: [ReactiveFormsModule, NgxSkeletonLoaderModule, BarRatingModule],
  templateUrl: './feedbackdialog.component.html',
  styleUrl: './feedbackdialog.component.scss',
})
export class FeedbackdialogComponent {
  private contentSVC = inject(ContentService);
  public lpContentFeedbackInProgress = false;
  public contentFeedbackForm: FormGroup;
  public recieveData = null;

  constructor(
    private dialogRef: MatDialogRef<FeedbackdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.recieveData = ReceivedData;
    this.contentFeedbackForm = new FormGroup({
      feedback: new FormControl(null, Validators.required),
      rating: new FormControl(null, Validators.required),
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onSubmitContentFeedback() {
    this.lpContentFeedbackInProgress = true;
    let payload = {
      ...this.contentFeedbackForm.value,
      contentId: this.recieveData['contentId'],
    };
    this.contentSVC.onSubmitContentFeedback(payload).subscribe({
      next: () => {
        this.onCloseDialog(true);
        this.lpContentFeedbackInProgress = false;
      },
      error: () => {
        this.lpContentFeedbackInProgress = false;
      },
    });
  }
}
