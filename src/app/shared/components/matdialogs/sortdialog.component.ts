import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-sortdialog',
  templateUrl: './sortdialog.component.html',
  styleUrls: ['./sortdialog.component.scss']
})
export class SortDialogComponent {
  constructor(private dialogRef: MatDialogRef<SortDialogComponent>) {}

  select(order: 'asc' | 'desc') {
    this.dialogRef.close(order);
  }

  close() {
    this.dialogRef.close();
  }
} 