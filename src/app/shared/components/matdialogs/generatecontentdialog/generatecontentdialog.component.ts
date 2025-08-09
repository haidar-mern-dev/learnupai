import { Component, inject, Inject, HostListener } from '@angular/core';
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

  contentFormats = [
    { label: 'Text', value: 'text', selected: true },
    { label: 'Flashcard', value: 'flashcard', selected: false },
    { label: 'Slide Deck', value: 'slide_deck', selected: false },
  ];

  targetLengths = [
    {
      label: 'Default - Very Short (1-2min)',
      value: 'very_short',
      selected: true,
    },
    { label: 'Short (3-4min)', value: 'short', selected: false },
    { label: 'Medium (2-10min)', value: 'medium', selected: false },
    { label: 'Custom', value: 'custom', selected: false },
  ];

  constructor(
    public dialogRef: MatDialogRef<GeneratecontentdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder
  ) {
    this.generateForm = this.fb.group({
      sectionTitle: [this.data?.content?.title || '', [Validators.required]],
      contentFormat: ['text'],
      targetLength: ['very_short'],
    });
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
  }

  onGenerateNow(): void {
    if (this.generateForm.valid && !this.isGenerating) {
      this.isGenerating = true;
      const payload = {
        id: this.data.content.id,
        contentFormat: this.generateForm.get('contentFormat')?.value,
        targetLength: this.generateForm.get('targetLength')?.value,
        sectionTitle: this.generateForm.get('sectionTitle')?.value,
      };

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

  onAddMoreContext(): void {
    this.dialogRef.close({ addMoreContext: true });
  }

  get selectedContentFormat() {
    return this.contentFormats.find((f) => f.selected);
  }

  get selectedTargetLength() {
    return this.targetLengths.find((l) => l.selected);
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
