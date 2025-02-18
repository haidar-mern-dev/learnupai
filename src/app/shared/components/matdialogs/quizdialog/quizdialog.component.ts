import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LearningplanService } from '../../../http/learningplan.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';

@Component({
  selector: 'app-quizdialog',
  imports: [NgxSkeletonLoaderModule],
  templateUrl: './quizdialog.component.html',
  styleUrl: './quizdialog.component.scss',
})
export class QuizdialogComponent {
  private learningPlanSVC = inject(LearningplanService);

  public receivedData = null;
  public isQuizLoading = true;
  public mcqContentPayload = null;

  constructor(
    private dialogRef: MatDialogRef<QuizdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    if (ReceivedData !== null) {
      this.receivedData = ReceivedData;
      this.onGenerateQuiz();
    }
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onGenerateQuiz() {
    let payload = {
      contentId: this.receivedData['contentId'],
    };
    this.learningPlanSVC.onGenerateQuiz(payload).subscribe({
      next: (res) => {
        this.mcqContentPayload = res['payload'];
        this.isQuizLoading = false;
      },
      error: () => {
        this.isQuizLoading = false;
      },
    });
  }
}
