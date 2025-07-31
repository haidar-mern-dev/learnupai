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

  constructor(
    public dialogRef: MatDialogRef<AddsectiondialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onContentOptions(): void {
    if (this.sectionTitle.trim()) {
      this.dialogRef.close({
        action: 'content-options',
        title: this.sectionTitle.trim(),
      });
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
}
