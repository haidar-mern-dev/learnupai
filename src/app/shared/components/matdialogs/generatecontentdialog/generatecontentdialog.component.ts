import {
  Component,
  inject,
  Inject,
  HostListener,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { LearningplanService } from '../../../http/learningplan.service';

@Component({
  selector: 'app-generatecontentdialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, FormsModule, ReactiveFormsModule],
  templateUrl: './generatecontentdialog.component.html',
  styleUrl: './generatecontentdialog.component.scss',
})
export class GeneratecontentdialogComponent {
  private learningPlanSVC = inject(LearningplanService);

  generateForm: FormGroup;
  isGenerating: boolean = false;
  isContentFormatDropdownOpen: boolean = false;
  isTargetLengthDropdownOpen: boolean = false;
  showDetailedView: boolean = false;
  uploadedFiles: File[] = [];

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  contentFormats = [
    { label: 'Text', value: 'TEXT', selected: true },
    { label: 'Flashcard', value: 'flashcard', selected: false },
    { label: 'Slide Deck', value: 'slide_deck', selected: false },
  ];

  targetLengths = [
    {
      label: 'Default - Very Short (1-2min)',
      value: '1',
      selected: true,
    },
    { label: 'Short (3-4min)', value: '4', selected: false },
    { label: 'Medium (2-10min)', value: '7', selected: false },
    { label: 'Custom', value: 'custom', selected: false },
  ];

  constructor(
    public dialogRef: MatDialogRef<GeneratecontentdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder
  ) {
    this.generateForm = this.fb.group({
      sectionTitle: [this.data?.content?.title || '', [Validators.required]],
      contentFormat: ['TEXT'],
      targetLength: ['1'],
      customTime: [''],
      // Detailed view fields
      description: [
        this.stripHtmlTags(this.data?.content?.description || ''),
        [Validators.required],
      ],
      targetAudience: [''],
      keyObjectives: [''],
      externalLink: [''],
      uploadedDocuments: [''],
    });

    // Update dialog width when view changes
    this.updateDialogWidth();
  }

  onClose(): void {
    this.dialogRef.close();
  }

  toggleContentFormatDropdown(): void {
    this.isContentFormatDropdownOpen = !this.isContentFormatDropdownOpen;
    this.isTargetLengthDropdownOpen = false;
  }

  toggleTargetLengthDropdown(): void {
    this.isTargetLengthDropdownOpen = !this.isTargetLengthDropdownOpen;
    this.isContentFormatDropdownOpen = false;
  }

  onContentFormatChange(format: any): void {
    this.contentFormats.forEach((f) => (f.selected = false));
    format.selected = true;
    this.generateForm.patchValue({ contentFormat: format.value });
    this.isContentFormatDropdownOpen = false;
  }

  onTargetLengthChange(length: any): void {
    this.targetLengths.forEach((l) => (l.selected = false));
    length.selected = true;
    this.generateForm.patchValue({ targetLength: length.value });
    this.isTargetLengthDropdownOpen = false;

    // Update custom time field validation based on selection
    if (length.value === 'custom') {
      this.generateForm
        .get('customTime')
        ?.setValidators([Validators.required, Validators.min(1)]);
    } else {
      this.generateForm.get('customTime')?.clearValidators();
      this.generateForm.get('customTime')?.setValue('');
    }
    this.generateForm.get('customTime')?.updateValueAndValidity();
  }

  onGenerateNow(): void {
    if (this.generateForm.valid && !this.isGenerating) {
      this.isGenerating = true;
      if (this.data.content.kind === 'TEXT') {
        let payload: any = {
          id: this.data.content.id,
          title: this.generateForm.get('sectionTitle')?.value,
          description: this.showDetailedView
            ? this.generateForm.get('description')?.value
            : this.data.content.description,
          kind: 'TEXT',
          estimatedDurationInMinutes: !this.isCustomTimeSelected
            ? this.generateForm.get('targetLength')?.value
            : this.generateForm.get('customTime')?.value,
          externalLinks: [],
        };

        // Add detailed view fields if available
        if (this.showDetailedView) {
          payload = {
            ...payload,
            // targetAudience:
            //   this.generateForm.get('targetAudience')?.value || '',
            // keyObjectives: this.generateForm.get('keyObjectives')?.value || '',
            externalLinks: this.generateForm.get('externalLink')?.value
              ? [this.generateForm.get('externalLink')?.value]
              : [],
            // uploadedDocuments:
            //   this.generateForm.get('uploadedDocuments')?.value || [],
          };
        }

        this.learningPlanSVC.onGenerateLearningPlanContent(payload).subscribe({
          next: (res) => {
            this.isGenerating = false;
            this.dialogRef.close(true);
          },
          error: (err) => {
            this.isGenerating = false;
            console.error('Error generating content:', err);
          },
        });
      }
    }
  }

  onAddMoreContext(): void {
    this.showDetailedView = true;
    this.updateDialogWidth();
    // Update validation for detailed view
    this.generateForm.get('description')?.setValidators([Validators.required]);
    this.generateForm.get('description')?.updateValueAndValidity();
  }

  onBack(): void {
    this.showDetailedView = false;
    this.updateDialogWidth();
    // Clear detailed view validation
    this.generateForm.get('description')?.clearValidators();
    this.generateForm.get('description')?.updateValueAndValidity();
  }

  private updateDialogWidth(): void {
    // Update dialog width based on current view
    const width = this.showDetailedView ? '701px' : '559px';
    this.dialogRef.updateSize(width);
  }

  private stripHtmlTags(html: string): string {
    if (!html) return '';

    // Create a temporary div element to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Get text content without HTML tags
    const textContent = tempDiv.textContent || tempDiv.innerText || '';

    // Clean up extra whitespace and line breaks
    return textContent.replace(/\s+/g, ' ').trim();
  }

  get selectedContentFormat() {
    return this.contentFormats.find((f) => f.selected);
  }

  get selectedTargetLength() {
    return this.targetLengths.find((l) => l.selected);
  }

  get isCustomTimeSelected(): boolean {
    return this.selectedTargetLength?.value === 'custom';
  }

  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files) {
      this.uploadedFiles = [
        ...this.uploadedFiles,
        ...Array.from(files as FileList),
      ];
      this.generateForm.patchValue({ uploadedDocuments: this.uploadedFiles });
    }
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (files) {
      this.uploadedFiles = [...this.uploadedFiles, ...Array.from(files)];
      this.generateForm.patchValue({ uploadedDocuments: this.uploadedFiles });
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onUploadClick(): void {
    this.fileInput.nativeElement.click();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    const dropdownContainers = document.querySelectorAll('.dropdown-container');
    let clickedInsideDropdown = false;

    dropdownContainers.forEach((container) => {
      if (container.contains(target)) {
        clickedInsideDropdown = true;
      }
    });

    if (!clickedInsideDropdown) {
      this.isContentFormatDropdownOpen = false;
      this.isTargetLengthDropdownOpen = false;
    }
  }
}
