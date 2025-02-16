import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-quizdialog',
  imports: [],
  templateUrl: './quizdialog.component.html',
  styleUrl: './quizdialog.component.scss',
})
export class QuizdialogComponent {
  constructor(
    private dialogRef: MatDialogRef<QuizdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {}

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }
}
