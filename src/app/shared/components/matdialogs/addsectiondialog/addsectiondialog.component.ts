import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-addsectiondialog',
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
  ],
  templateUrl: './addsectiondialog.component.html',
  styleUrl: './addsectiondialog.component.scss',
})
export class AddsectiondialogComponent {
  sectionTitle: string = '';
  currentStep: number = 1;
  selectedContentMethod: string = 'generate-ai';

  contentMethods = [
    { id: 'generate-ai', label: 'Generate Section with AI' },
    { id: 'extract-link', label: 'Extract Content from a link' },
    { id: 'upload-document', label: 'Upload a document' },
    { id: 'blank-canvas', label: 'Blank canvas' },
  ];

  constructor(
    public dialogRef: MatDialogRef<AddsectiondialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onContentOptions(): void {
    if (this.sectionTitle.trim()) {
      this.currentStep = 2;
    }
  }

  onSeeLearningPlanList(): void {
    if (this.sectionTitle.trim()) {
      this.dialogRef.close({
        action: 'see-learning-plans',
        title: this.sectionTitle.trim(),
      });
    }
  }

  onBack(): void {
    if (this.currentStep > 1) {
      this.currentStep = 1;
    }
  }

  onContinue(): void {
    if (this.currentStep === 2) {
      this.dialogRef.close({
        action: 'content-options',
        title: this.sectionTitle.trim(),
        method: this.selectedContentMethod,
      });
    }
  }

  onSelectContentMethod(methodId: string): void {
    this.selectedContentMethod = methodId;
  }
}
