import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatRadioModule } from '@angular/material/radio';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-generatelpdialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatRadioModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './generatelpdialog.component.html',
  styleUrl: './generatelpdialog.component.scss',
})
export class GeneratelpdialogComponent {
  currentStep: number = 1;
  selectedOption: string = 'new';
  detailsForm: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<GeneratelpdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder
  ) {
    this.detailsForm = this.fb.group({
      title: ['', [Validators.required]],
      description: [''],
    });

    // Update dialog width when step changes
    this.updateDialogWidth();
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onStartCreating(): void {
    if (this.currentStep === 1) {
      this.currentStep = 2;
      this.updateDialogWidth();
    } else if (this.currentStep === 2) {
      if (this.detailsForm.valid) {
        this.dialogRef.close({
          step: this.currentStep,
          option: this.selectedOption,
          details: this.detailsForm.value,
        });
      }
    }
  }

  onAddContentManually(): void {
    if (this.detailsForm.valid) {
      this.dialogRef.close({
        step: this.currentStep,
        option: 'manual',
        details: this.detailsForm.value,
      });
    }
  }

  private updateDialogWidth(): void {
    // Update dialog width based on current step
    const width = this.currentStep === 1 ? '460px' : '700px';
    this.dialogRef.updateSize(width);
  }

  get isFormValid(): boolean {
    return this.detailsForm.valid;
  }
}
