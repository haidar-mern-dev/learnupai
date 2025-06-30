import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-duedatedialog',
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
  ],
  templateUrl: './duedatedialog.component.html',
  styleUrl: './duedatedialog.component.scss',
})
export class DuedatedialogComponent {
  selectedDate: Date | null = null;

  constructor(
    public dialogRef: MatDialogRef<DuedatedialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    console.log('Dialog data:', this.data);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (this.selectedDate) {
      this.dialogRef.close(this.selectedDate);
    }
  }

  // Method to manually open the date picker
  openDatePicker(picker: any): void {
    picker.open();
  }
}
