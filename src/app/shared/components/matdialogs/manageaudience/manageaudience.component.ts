import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-manageaudience',
  imports: [],
  templateUrl: './manageaudience.component.html',
  styleUrl: './manageaudience.component.scss',
})
export class ManageaudienceComponent {
  public recieveData = null;

  constructor(
    private dialogRef: MatDialogRef<ManageaudienceComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {}

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }
}
