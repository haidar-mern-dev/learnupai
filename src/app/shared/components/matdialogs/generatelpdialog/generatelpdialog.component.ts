import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatRadioModule } from '@angular/material/radio';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-generatelpdialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatRadioModule, FormsModule],
  templateUrl: './generatelpdialog.component.html',
  styleUrl: './generatelpdialog.component.scss',
})
export class GeneratelpdialogComponent {
  selectedOption: string = 'new';

  constructor(
    public dialogRef: MatDialogRef<GeneratelpdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  onStartCreating(): void {
    this.dialogRef.close(this.selectedOption);
  }
}
