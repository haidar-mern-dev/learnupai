import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';

@Component({
  selector: 'app-autogeneratecontentdialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './autogeneratecontentdialog.component.html',
  styleUrls: ['./autogeneratecontentdialog.component.scss'],
})
export class AutogeneratecontentdialogComponent {
  constructor(
    public dialogRef: MatDialogRef<AutogeneratecontentdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  onConfirmAutoGeneration(): void {
    this.dialogRef.close(true);
  }
}
