import { Component, inject, Inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ContentService } from '../../../http/content.service';

@Component({
  selector: 'app-improvecontentdialog',
  standalone: true,
  imports: [ReactiveFormsModule, NgxSkeletonLoaderModule],
  templateUrl: './improvecontentdialog.component.html',
  styleUrl: './improvecontentdialog.component.scss',
})
export class ImprovecontentdialogComponent {
  private contentSVC = inject(ContentService);
  public improveContentInProgress = false;
  public improveContentForm: FormGroup;
  public recieveData = null;

  constructor(
    private dialogRef: MatDialogRef<ImprovecontentdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.recieveData = ReceivedData;
    this.improveContentForm = new FormGroup({
      prompt: new FormControl(null, Validators.required),
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onSubmitImproveContent() {
    this.improveContentInProgress = true;
    let payload = {
      ...this.improveContentForm.value,
      contentId: this.recieveData['contentId'],
    };

    // Note: You'll need to implement the actual API call in ContentService
    // For now, I'm simulating the API call structure
    this.contentSVC.onImproveContent(payload).subscribe({
      next: () => {
        this.improveContentInProgress = false;
        this.onCloseDialog(true);
      },
      error: () => {
        this.improveContentInProgress = false;
      },
    });
  }
}
