import { Component, Inject, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { LPCONTENTKIND } from '../../../constants/lpContentKind';

@Component({
  selector: 'app-addsectiondialog',
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
  ],
  templateUrl: './addsectiondialog.component.html',
  styleUrl: './addsectiondialog.component.scss',
})
export class AddsectiondialogComponent {
  sectionTitle: string = '';
  sectionDescription: string = '';
  currentStep: number = 1;
  selectedContentMethod: string = 'generate-ai';

  // Step 3 - AI Generation specific properties
  selectedContentFormat: string = 'TEXT';
  selectedTargetLength: string = 'very-short';
  customTargetLength: number = 13;
  showContentFormatDropdown: boolean = false;
  showTargetLengthDropdown: boolean = false;

  // Flashcard specific properties
  isFlashcardCountDropdownOpen: boolean = false;
  flashcardCounts = [
    { label: '3 cards', value: '3', selected: true },
    { label: 'Custom', value: 'custom', selected: false },
  ];
  customFlashcardCount: string = '';

  // Step 3 - Extract Link specific properties
  linkUrl: string = '';

  // Step 3 - Upload Document specific properties
  uploadedFile: File | null = null;
  isDragOver: boolean = false;

  // Learning Plan Selection specific properties
  selectedLearningPlan: string = '';
  selectedLearningPlanContent: string = '';
  showLearningPlanDropdown: boolean = false;
  showLearningPlanContentDropdown: boolean = false;

  // Step 5: AI Generation Form specific properties
  step5CourseDescription: string = '';
  step5TargetAudience: string = '';
  step5KeyObjectives: string = '';
  step5ExternalLink: string = '';
  step5UploadedFiles: File[] = [];

  // Mock data for learning plans (replace with actual API data)
  learningPlans = [
    { id: 'lp-1', title: 'JavaScript Fundamentals', contentCount: 5 },
    { id: 'lp-2', title: 'React Development', contentCount: 8 },
    { id: 'lp-3', title: 'Node.js Backend', contentCount: 6 },
    { id: 'lp-4', title: 'Database Design', contentCount: 4 },
  ];

  learningPlanContents: {
    [key: string]: Array<{ id: string; title: string; type: string }>;
  } = {
    'lp-1': [
      { id: 'content-1', title: 'Variables and Data Types', type: 'Video' },
      { id: 'content-2', title: 'Functions and Scope', type: 'Article' },
      { id: 'content-3', title: 'DOM Manipulation', type: 'Interactive' },
      { id: 'content-4', title: 'Event Handling', type: 'Video' },
      { id: 'content-5', title: 'Async Programming', type: 'Quiz' },
    ],
    'lp-2': [
      { id: 'content-6', title: 'Components and JSX', type: 'Video' },
      { id: 'content-7', title: 'State Management', type: 'Article' },
      { id: 'content-8', title: 'Hooks Deep Dive', type: 'Interactive' },
    ],
    'lp-3': [
      { id: 'content-9', title: 'Express Server Setup', type: 'Video' },
      { id: 'content-10', title: 'API Development', type: 'Article' },
    ],
    'lp-4': [
      { id: 'content-11', title: 'SQL Basics', type: 'Video' },
      { id: 'content-12', title: 'Database Relationships', type: 'Article' },
    ],
  };

  contentMethods = [
    { id: 'generate-ai', label: 'Generate Section with AI' },
    { id: 'extract-link', label: 'Extract Content from a link' },
    { id: 'upload-document', label: 'Upload a document' },
    { id: 'blank-canvas', label: 'Blank canvas' },
  ];

  contentFormats = LPCONTENTKIND.map((item) => ({
    id: item.value,
    label: item.label,
  }));

  targetLengths = [
    { id: 'very-short', label: 'Default - Very Short (1-2min)' },
    { id: 'short', label: 'Short (3-4min)' },
    { id: 'medium', label: 'Medium (2-10min)' },
    { id: 'custom', label: 'Custom' },
  ];

  constructor(
    public dialogRef: MatDialogRef<AddsectiondialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.updateDialogWidth();
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onContentOptions(): void {
    if (this.sectionTitle.trim()) {
      this.currentStep = 2;
      this.updateDialogWidth();
    }
  }

  onSeeLearningPlanList(): void {
    if (this.sectionTitle.trim()) {
      // Navigate to learning plan selection step instead of closing
      this.currentStep = 4; // Special step for learning plan selection
      this.updateDialogWidth();
    }
  }

  onBack(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.updateDialogWidth();
      // Close any open dropdowns when going back
      this.showContentFormatDropdown = false;
      this.showTargetLengthDropdown = false;
      this.showLearningPlanDropdown = false;
      this.showLearningPlanContentDropdown = false;
    }
  }

  onContinue(): void {
    if (this.currentStep === 2) {
      // Check if Generate AI, Extract Link, or Upload Document is selected to go to Step 3
      if (
        this.selectedContentMethod === 'generate-ai' ||
        this.selectedContentMethod === 'extract-link' ||
        this.selectedContentMethod === 'upload-document'
      ) {
        this.currentStep = 3;
        this.updateDialogWidth();
      } else if (this.selectedContentMethod === 'blank-canvas') {
        // Blank Canvas - close dialog directly with specific action
        this.dialogRef.close({
          action: 'blank-canvas',
          title: this.sectionTitle.trim(),
          method: this.selectedContentMethod,
        });
      } else {
        // For other methods, close dialog directly
        this.dialogRef.close({
          action: 'content-options',
          title: this.sectionTitle.trim(),
          method: this.selectedContentMethod,
        });
      }
    } else if (this.currentStep === 3) {
      if (this.selectedContentMethod === 'generate-ai') {
        // Step 3 - Go to Step 5 for AI Generation
        this.currentStep = 5;
        this.updateDialogWidth();
      } else if (this.selectedContentMethod === 'extract-link') {
        // Step 3 - Continue to Link Extraction
        this.dialogRef.close({
          action: 'link-extraction',
          title: this.sectionTitle.trim(),
          method: this.selectedContentMethod,
          linkUrl: this.linkUrl.trim(),
        });
      } else if (this.selectedContentMethod === 'upload-document') {
        // Step 3 - Continue to Document Upload
        this.dialogRef.close({
          action: 'document-upload',
          title: this.sectionTitle.trim(),
          method: this.selectedContentMethod,
          uploadedFile: this.uploadedFile,
        });
      }
    }
  }

  onSelectContentMethod(methodId: string): void {
    this.selectedContentMethod = methodId;
  }

  // Step 3 - Dropdown methods
  toggleContentFormatDropdown(): void {
    this.showContentFormatDropdown = !this.showContentFormatDropdown;
    if (this.showContentFormatDropdown) {
      this.showTargetLengthDropdown = false;
    }
  }

  toggleTargetLengthDropdown(): void {
    this.showTargetLengthDropdown = !this.showTargetLengthDropdown;
    if (this.showTargetLengthDropdown) {
      this.showContentFormatDropdown = false;
    }
  }

  selectContentFormat(formatId: string): void {
    this.selectedContentFormat = formatId;
    this.showContentFormatDropdown = false;

    // Reset flashcard count if switching away from flashcard format
    if (formatId !== 'FLASH_CARD') {
      this.flashcardCounts.forEach((c) => (c.selected = false));
      this.flashcardCounts[0].selected = true; // Reset to default 3 cards
      this.isFlashcardCountDropdownOpen = false;
      this.customFlashcardCount = '';
    }

    // Reset target length if switching to flashcard format
    if (formatId === 'FLASH_CARD') {
      this.selectedTargetLength = 'very-short';
      this.customTargetLength = 13;
      this.showTargetLengthDropdown = false;
    }
  }

  selectTargetLength(lengthId: string): void {
    this.selectedTargetLength = lengthId;
    this.showTargetLengthDropdown = false;
  }

  // Flashcard count dropdown methods
  toggleFlashcardCountDropdown(): void {
    this.isFlashcardCountDropdownOpen = !this.isFlashcardCountDropdownOpen;
    this.showContentFormatDropdown = false;
    this.showTargetLengthDropdown = false;
  }

  onFlashcardCountChange(count: any): void {
    this.flashcardCounts.forEach((c) => (c.selected = false));
    count.selected = true;
    this.isFlashcardCountDropdownOpen = false;

    // Update custom flashcard count field validation based on selection
    if (count.value === 'custom') {
      // For now, just clear the custom value when switching to custom
      this.customFlashcardCount = '';
    }
  }

  getSelectedContentFormatLabel(): string {
    const format = this.contentFormats.find(
      (f) => f.id === this.selectedContentFormat
    );
    return format ? format.label : 'Text';
  }

  getSelectedTargetLengthLabel(): string {
    const length = this.targetLengths.find(
      (l) => l.id === this.selectedTargetLength
    );
    return length ? length.label : 'Default: Very Short (1-2min)';
  }

  isCustomTargetLength(): boolean {
    return this.selectedTargetLength === 'custom';
  }

  isTextContentFormat(): boolean {
    return this.selectedContentFormat === 'TEXT';
  }

  isFlashcardContentFormat(): boolean {
    return this.selectedContentFormat === 'FLASH_CARD';
  }

  get selectedFlashcardCount() {
    return this.flashcardCounts.find((c) => c.selected);
  }

  get isCustomFlashcardCountSelected(): boolean {
    return this.selectedFlashcardCount?.value === 'custom';
  }

  isValidUrl(): boolean {
    if (!this.linkUrl.trim()) return false;
    try {
      new URL(this.linkUrl.trim());
      return true;
    } catch {
      return false;
    }
  }

  getSelectedMethodLabel(): string {
    const method = this.contentMethods.find(
      (m) => m.id === this.selectedContentMethod
    );
    return method ? method.label : '';
  }

  // File Upload Methods
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.uploadedFile = input.files[0];
    }
  }

  onFileDropped(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;

    if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
      this.uploadedFile = event.dataTransfer.files[0];
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
  }

  hasUploadedFile(): boolean {
    return this.uploadedFile !== null;
  }

  getUploadedFileName(): string {
    return this.uploadedFile ? this.uploadedFile.name : '';
  }

  // Helper method to get Step 2 button text
  getStep2ButtonText(): string {
    return this.selectedContentMethod === 'blank-canvas'
      ? 'Add New Section'
      : 'Continue';
  }

  // Learning Plan Selection Methods
  toggleLearningPlanDropdown(): void {
    this.showLearningPlanDropdown = !this.showLearningPlanDropdown;
    if (this.showLearningPlanDropdown) {
      this.showLearningPlanContentDropdown = false;
    }
  }

  toggleLearningPlanContentDropdown(): void {
    if (this.selectedLearningPlan) {
      this.showLearningPlanContentDropdown =
        !this.showLearningPlanContentDropdown;
      if (this.showLearningPlanContentDropdown) {
        this.showLearningPlanDropdown = false;
      }
    }
  }

  selectLearningPlan(planId: string): void {
    this.selectedLearningPlan = planId;
    this.selectedLearningPlanContent = ''; // Reset content selection
    this.showLearningPlanDropdown = false;
  }

  selectLearningPlanContent(contentId: string): void {
    this.selectedLearningPlanContent = contentId;
    this.showLearningPlanContentDropdown = false;
  }

  getSelectedLearningPlanLabel(): string {
    const plan = this.learningPlans.find(
      (p) => p.id === this.selectedLearningPlan
    );
    return plan ? plan.title : 'Learning Plan List Here';
  }

  getSelectedLearningPlanContentLabel(): string {
    if (!this.selectedLearningPlan) return 'Learning Plan Content List';

    const contents = this.learningPlanContents[this.selectedLearningPlan];
    const content = contents?.find(
      (c) => c.id === this.selectedLearningPlanContent
    );
    return content ? content.title : 'Learning Plan Content List';
  }

  getCurrentLearningPlanContents(): Array<{
    id: string;
    title: string;
    type: string;
  }> {
    return this.selectedLearningPlan
      ? this.learningPlanContents[this.selectedLearningPlan] || []
      : [];
  }

  canDuplicateContent(): boolean {
    return !!(this.selectedLearningPlan && this.selectedLearningPlanContent);
  }

  onDuplicateContent(): void {
    if (this.canDuplicateContent()) {
      this.dialogRef.close({
        action: 'duplicate-content',
        title: this.sectionTitle.trim(),
        selectedLearningPlan: this.selectedLearningPlan,
        selectedContent: this.selectedLearningPlanContent,
      });
    }
  }

  // Step 5: AI Generation Form Methods
  hasStep5UploadedFiles(): boolean {
    return this.step5UploadedFiles.length > 0;
  }

  onStep5FileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      for (let i = 0; i < input.files.length; i++) {
        const file = input.files[i];
        if (!this.step5UploadedFiles.find((f) => f.name === file.name)) {
          this.step5UploadedFiles.push(file);
        }
      }
    }
  }

  onStep5FileDropped(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      for (let i = 0; i < event.dataTransfer.files.length; i++) {
        const file = event.dataTransfer.files[i];
        if (!this.step5UploadedFiles.find((f) => f.name === file.name)) {
          this.step5UploadedFiles.push(file);
        }
      }
    }
  }

  removeStep5File(fileToRemove: File): void {
    this.step5UploadedFiles = this.step5UploadedFiles.filter(
      (file) => file !== fileToRemove
    );
  }

  isStep5FormValid(): boolean {
    return !!(this.sectionTitle.trim() && this.step5CourseDescription.trim());
  }

  onGenerateAI(): void {
    if (this.isStep5FormValid()) {
      this.dialogRef.close({
        action: 'ai-generation-advanced',
        title: this.sectionTitle.trim(),
        method: this.selectedContentMethod,
        contentFormat: this.selectedContentFormat,
        targetLength: this.selectedTargetLength,
        customTargetLength:
          this.selectedTargetLength === 'custom'
            ? this.customTargetLength
            : null,
        flashcardCount:
          this.selectedContentFormat === 'FLASH_CARD'
            ? this.isCustomFlashcardCountSelected
              ? this.customFlashcardCount
              : this.selectedFlashcardCount?.value
            : null,
        // Step 5 specific data
        courseDescription: this.step5CourseDescription.trim(),
        targetAudience: this.step5TargetAudience.trim(),
        keyObjectives: this.step5KeyObjectives.trim(),
        externalLink: this.step5ExternalLink.trim(),
        uploadedFiles: this.step5UploadedFiles,
      });
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const selectWrapper = target.closest('.select-wrapper');

    if (!selectWrapper) {
      this.showContentFormatDropdown = false;
      this.showTargetLengthDropdown = false;
      this.isFlashcardCountDropdownOpen = false;
      this.showLearningPlanDropdown = false;
      this.showLearningPlanContentDropdown = false;
    }
  }

  private updateDialogWidth(): void {
    // Update dialog width based on current step
    // Step 1: Narrow dialog for title input (460px)
    // Steps 2-4: Standard wide dialog for forms and content (700px)
    // Step 5: Extra wide dialog for AI generation form (900px)
    let width = '460px';
    if (this.currentStep === 1) {
      width = '460px';
    } else if (this.currentStep === 2 || this.currentStep === 3) {
      width = '560px';
    } else if (this.currentStep === 3) {
      width = '600px';
    } else if (this.currentStep === 5) {
      width = '700px';
    }
    this.dialogRef.updateSize(width);
  }
}
