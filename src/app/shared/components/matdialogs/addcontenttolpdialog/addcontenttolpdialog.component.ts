import { Component, Inject, inject } from '@angular/core';
import { ContentService } from '../../../http/content.service';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';

@Component({
  selector: 'app-addcontenttolpdialog',
  imports: [NgxSkeletonLoaderModule, ReactiveFormsModule],
  templateUrl: './addcontenttolpdialog.component.html',
  styleUrl: './addcontenttolpdialog.component.scss',
})
export class AddcontenttolpdialogComponent {
  private contentSVC = inject(ContentService);
  public lpAddContentInProgress = false;
  public addContentLPForm: FormGroup;
  public recieveData = null;
  public isTitleAdded = false;

  constructor(
    private dialogRef: MatDialogRef<AddcontenttolpdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.recieveData = ReceivedData;
    this.addContentLPForm = new FormGroup({
      title: new FormControl(null, Validators.required),
      url: new FormControl(null, Validators.required),
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onAddContentToLP() {
    this.lpAddContentInProgress = true;
    let payload = {
      learningPlanId: this.recieveData.learningPlanId,
      ...this.addContentLPForm.value,
    };
    this.contentSVC.onAddContentToLP(payload).subscribe({
      next: () => {
        this.lpAddContentInProgress = false;
        this.onCloseDialog(true);
      },
      error: () => (this.lpAddContentInProgress = false),
    });
  }

  onNextStep() {
    this.isTitleAdded = true;
  }
}
