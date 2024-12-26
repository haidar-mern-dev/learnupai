import { Component, Inject, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-manageorganisationdialog',
  imports: [],
  templateUrl: './manageorganisationdialog.component.html',
  styleUrl: './manageorganisationdialog.component.scss',
})
export class ManageorganisationdialogComponent {
  constructor(
    private dialogRef: MatDialogRef<ManageorganisationdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {}

  onCloseDialog(type: string) {
    this.dialogRef.close(type);
  }
}
