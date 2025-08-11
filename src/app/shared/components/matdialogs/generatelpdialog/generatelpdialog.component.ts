import { Component, inject, Inject } from '@angular/core';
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
import { LearningplanService } from '../../../http/learningplan.service';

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
  private learningPlanSVC = inject(LearningplanService);

  currentStep: number = 1;
  selectedOption: string = 'FROM_SCRATCH';
  detailsForm: FormGroup;
  descriptionForm: FormGroup;
  uploadedFiles: File[] = [];
  isGenerating: boolean = false;
  lpCreationPayload = {
    title: null,
    description: null,
    kind: 'REGULAR',
    creationMethod: 'FROM_SCRATCH',
    organizationId: null,
    externalLinks: [],
    uploadedDocuments: [],
    llm: 'Gemini 2.5 Flash',
    generateOutline: true,
    // targetAudience: null,
    // keyObjectives: null,
  };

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

    if (this.data !== null) {
      this.lpCreationPayload.organizationId = this.data.organisationId;
    }
    console.log(this.lpCreationPayload);
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onStartCreating(): void {
    this.lpCreationPayload.creationMethod = this.selectedOption;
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
        this.lpCreationPayload.title = this.detailsForm.get('title')?.value;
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
      // Set title and description from details form
      this.lpCreationPayload.title = this.detailsForm.get('title')?.value;
      this.lpCreationPayload.description =
        this.detailsForm.get('description')?.value;

      // Set generateOutline to false for manual content addition
      this.lpCreationPayload.generateOutline = false;

      // Call the service to create learning plan with manual content
      this.isGenerating = true;
      this.learningPlanSVC
        .onCreateLearningPlan(this.lpCreationPayload)
        .subscribe({
          next: (res) => {
            this.isGenerating = false;
            window.location.reload();
          },
          error: (err) => {
            this.isGenerating = false;
            console.log(err);
          },
        });
    }
  }

  onGenerateOutline(isgenerateOutline = true): void {
    if (this.descriptionForm.valid && !this.isGenerating) {
      this.lpCreationPayload.generateOutline = isgenerateOutline;
      this.isGenerating = true;

      // Set all form values when generating outline
      this.lpCreationPayload.title = this.descriptionForm.get('title')?.value;
      this.lpCreationPayload.description =
        this.descriptionForm.get('about')?.value;
      // this.lpCreationPayload.targetAudience =
      //   this.descriptionForm.get('targetAudience')?.value;
      // this.lpCreationPayload.keyObjectives =
      //   this.descriptionForm.get('keyObjectives')?.value;
      this.lpCreationPayload.externalLinks = this.descriptionForm.get(
        'externalLink'
      )?.value
        ? [this.descriptionForm.get('externalLink')?.value]
        : [];

      this.learningPlanSVC
        .onCreateLearningPlan(this.lpCreationPayload)
        .subscribe({
          next: (res) => {
            this.isGenerating = false;
            window.location.reload();
          },
          error: (err) => {
            this.isGenerating = false;
            console.log(err);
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
    // Step 1: Narrow dialog for selection (460px)
    // Steps 2-5 and beyond: Wide dialog for forms and content (700px)
    const width = this.currentStep === 1 ? '460px' : '700px';
    this.dialogRef.updateSize(width);
  }

  get isFormValid(): boolean {
    return this.currentStep === 2
      ? this.detailsForm.valid
      : this.descriptionForm.valid;
  }
}
