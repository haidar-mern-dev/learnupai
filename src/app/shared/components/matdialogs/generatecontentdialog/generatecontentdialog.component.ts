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
import { LPCONTENTKIND } from '../../../constants/lpContentKind';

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

  contentFormats = LPCONTENTKIND.filter((item) =>
    ['TEXT', 'FLASH_CARD', 'SLIDE_DECK'].includes(item.value)
  ).map((item, index) => ({
    ...item,
    selected: index === 0, // First item (TEXT) is selected by default
  }));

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

  // Flashcard specific properties
  isFlashcardCountDropdownOpen: boolean = false;
  flashcardCounts = [
    { label: '3 cards', value: '3', selected: true },
    { label: 'Custom', value: 'custom', selected: false },
  ];
  customFlashcardCount: string = '';

  constructor(
    public dialogRef: MatDialogRef<GeneratecontentdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder
  ) {
    // Determine the initial content format based on data
    let initialContentFormat = 'TEXT';
    if (this.data?.isContentKindChange && this.data?.content?.kind) {
      initialContentFormat = this.data.content.kind;
    }

    this.generateForm = this.fb.group({
      sectionTitle: [this.data?.content?.title || '', [Validators.required]],
      contentFormat: [initialContentFormat],
      targetLength: ['1'],
      customTime: [''],
      // Flashcard specific field
      flashcardCount: ['3'],
      customFlashcardCount: [''],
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

    // Update content format selection state if it's a content kind change
    if (this.data?.isContentKindChange && this.data?.content?.kind) {
      this.contentFormats.forEach((format) => {
        format.selected = format.value === this.data.content.kind;
      });
    }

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

    // Reset flashcard count if switching away from flashcard format
    if (format.value !== 'FLASH_CARD') {
      this.generateForm.patchValue({ flashcardCount: '3' });
      this.generateForm.patchValue({ customFlashcardCount: '' });
      this.flashcardCounts.forEach((c) => (c.selected = false));
      this.flashcardCounts[0].selected = true; // Reset to default 3 cards
      this.isFlashcardCountDropdownOpen = false;
    }

    // Reset target length if switching to flashcard format
    if (format.value === 'FLASH_CARD') {
      this.generateForm.patchValue({ targetLength: '1' });
      this.generateForm.patchValue({ customTime: '' });
      this.targetLengths.forEach((l) => (l.selected = false));
      this.targetLengths[0].selected = true; // Reset to default
      this.isTargetLengthDropdownOpen = false;
    }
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

  // Flashcard count dropdown methods
  toggleFlashcardCountDropdown(): void {
    this.isFlashcardCountDropdownOpen = !this.isFlashcardCountDropdownOpen;
    this.isContentFormatDropdownOpen = false;
    this.isTargetLengthDropdownOpen = false;
  }

  onFlashcardCountChange(count: any): void {
    this.flashcardCounts.forEach((c) => (c.selected = false));
    count.selected = true;
    this.generateForm.patchValue({ flashcardCount: count.value });
    this.isFlashcardCountDropdownOpen = false;

    // Update custom flashcard count field validation based on selection
    if (count.value === 'custom') {
      this.generateForm
        .get('customFlashcardCount')
        ?.setValidators([Validators.required, Validators.min(1)]);
    } else {
      this.generateForm.get('customFlashcardCount')?.clearValidators();
      this.generateForm.get('customFlashcardCount')?.setValue('');
    }
    this.generateForm.get('customFlashcardCount')?.updateValueAndValidity();
  }

  onGenerateNow(): void {
    if (this.isFormValidForFormat() && !this.isGenerating) {
      this.isGenerating = true;
      const contentFormat = this.generateForm.get('contentFormat')?.value;
      if (contentFormat === 'FLASH_CARD') {
        // Flashcard payload
        const flashcardCount = !this.isCustomFlashcardCountSelected
          ? this.generateForm.get('flashcardCount')?.value
          : this.generateForm.get('customFlashcardCount')?.value;

        if (!flashcardCount) {
          this.isGenerating = false;
          console.error('Flashcard count is required for flashcard format');
          return;
        }

        const flashcardPayload = {
          id: this.data.content.id,
          numberOfFlashCards: parseInt(flashcardCount),
          targetLanguage: 'en', // Assuming a default target language for flashcards
          complexityLevel: 'Intermediate', // Hardcoded for now
          generateImages: true, // Hardcoded for now
          kind: 'FLASH_CARD',
          externalLinks:
            this.showDetailedView &&
            this.generateForm.get('externalLink')?.value
              ? [this.generateForm.get('externalLink')?.value]
              : [],
        };

        this.learningPlanSVC
          .onGenerateLearningPlanContent(flashcardPayload, 'FLASH_CARD')
          .subscribe({
            next: (res) => {
              this.isGenerating = false;
              this.dialogRef.close(true);
            },
            error: (err) => {
              this.isGenerating = false;
              console.error('Error generating flashcard content:', err);
            },
          });
      } else {
        // Text payload
        const textPayload = {
          id: this.data.content.id,
          title: this.generateForm.get('sectionTitle')?.value,
          description: this.showDetailedView
            ? this.generateForm.get('description')?.value
            : this.data.content.description,
          kind: 'TEXT',
          estimatedDurationInMinutes: !this.isCustomTimeSelected
            ? this.generateForm.get('targetLength')?.value
            : this.generateForm.get('customTime')?.value,
          externalLinks:
            this.showDetailedView &&
            this.generateForm.get('externalLink')?.value
              ? [this.generateForm.get('externalLink')?.value]
              : [],
        };

        this.learningPlanSVC
          .onGenerateLearningPlanContent(textPayload, 'TEXT')
          .subscribe({
            next: (res) => {
              this.isGenerating = false;
              this.dialogRef.close(true);
            },
            error: (err) => {
              this.isGenerating = false;
              console.error('Error generating text content:', err);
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

  get selectedFlashcardCount() {
    return this.flashcardCounts.find((c) => c.selected);
  }

  get isCustomTimeSelected(): boolean {
    return this.selectedTargetLength?.value === 'custom';
  }

  get isCustomFlashcardCountSelected(): boolean {
    return this.selectedFlashcardCount?.value === 'custom';
  }

  // Check if form is valid for current content format
  isFormValidForFormat(): boolean {
    const baseValid =
      this.generateForm.get('sectionTitle')?.valid &&
      this.generateForm.get('description')?.valid;

    if (this.generateForm.get('contentFormat')?.value === 'FLASH_CARD') {
      const flashcardCountValid = this.isCustomFlashcardCountSelected
        ? this.generateForm.get('customFlashcardCount')?.valid
        : this.generateForm.get('flashcardCount')?.valid;

      return baseValid && flashcardCountValid;
    } else {
      // For non-flashcard formats, check target length validation
      const targetLengthValid = this.isCustomTimeSelected
        ? this.generateForm.get('customTime')?.valid
        : this.generateForm.get('targetLength')?.valid;

      return baseValid && targetLengthValid;
    }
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
      this.isFlashcardCountDropdownOpen = false;
    }
  }

  getContentKindLabel(kind: string): string {
    const contentType = LPCONTENTKIND.find((item) => item.value === kind);
    return contentType ? contentType.label : kind;
  }
}
