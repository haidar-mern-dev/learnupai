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

@Component({
  selector: 'app-generatelpdialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatRadioModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './generatelpdialog.component.html',
  styleUrl: './generatelpdialog.component.scss',
})
export class GeneratelpdialogComponent {
  currentStep: number = 1;
  selectedOption: string = 'new';
  detailsForm: FormGroup;
  descriptionForm: FormGroup;
  uploadedFiles: File[] = [];

  constructor(
    public dialogRef: MatDialogRef<GeneratelpdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder
  ) {
    this.detailsForm = this.fb.group({
      title: ['', [Validators.required]],
      description: [''],
    });

    this.descriptionForm = this.fb.group({
      title: ['', [Validators.required]],
      about: ['', [Validators.required]],
      targetAudience: [''],
      keyObjectives: [''],
      externalLink: [''],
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
        this.currentStep = 3;
        this.updateDialogWidth();
        // Pre-fill the title in step 3
        this.descriptionForm.patchValue({
          title: this.detailsForm.get('title')?.value,
        });
      }
    }
  }

  onBack(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.updateDialogWidth();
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

  onGenerateOutline(): void {
    if (this.descriptionForm.valid) {
      this.dialogRef.close({
        step: this.currentStep,
        option: 'ai',
        details: {
          ...this.detailsForm.value,
          ...this.descriptionForm.value,
          files: this.uploadedFiles,
        },
      });
    }
  }

  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files) {
      this.uploadedFiles = [
        ...this.uploadedFiles,
        ...Array.from(files as FileList),
      ];
    }
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (files) {
      this.uploadedFiles = [...this.uploadedFiles, ...Array.from(files)];
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  private updateDialogWidth(): void {
    // Update dialog width based on current step
    const width = this.currentStep === 1 ? '460px' : '700px';
    this.dialogRef.updateSize(width);
  }

  get isFormValid(): boolean {
    return this.currentStep === 2
      ? this.detailsForm.valid
      : this.descriptionForm.valid;
  }
}
