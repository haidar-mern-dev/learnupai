import { Component, inject, Inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LearningplanService } from '../../../http/learningplan.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';

@Component({
  selector: 'app-duplicatelpdialog',
  imports: [ReactiveFormsModule, NgxSkeletonLoaderModule],
  templateUrl: './duplicatelpdialog.component.html',
  styleUrl: './duplicatelpdialog.component.scss',
})
export class DuplicatelpdialogComponent {
  private learningPlanSVC = inject(LearningplanService);

  public duplicateLPForm: FormGroup;
  public recieveData = null;
  public lpDuplicationInProgress = false;

  constructor(
    private dialogRef: MatDialogRef<DuplicatelpdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.recieveData = ReceivedData;
    this.duplicateLPForm = new FormGroup({
      title: new FormControl(null, Validators.required),
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onSubmit() {
    this.lpDuplicationInProgress = true;
    let payload = {
      ...this.duplicateLPForm.value,
      learningPlanId: this.recieveData['learningPlanId'],
    };
    if (this.recieveData.contentIds) {
      payload['contentIds'] = this.recieveData.contentIds;
    }
    this.learningPlanSVC.onCloneLearningPlan(payload).subscribe({
      next: (res) => {
        this.onCloseDialog(true);
        this.lpDuplicationInProgress = false;
      },
      error: (error) => {
        this.lpDuplicationInProgress = false;
      },
    });
  }
}
