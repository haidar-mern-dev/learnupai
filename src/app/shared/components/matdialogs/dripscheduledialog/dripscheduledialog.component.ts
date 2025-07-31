import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';

interface ReleaseOption {
  value: string;
  label: string;
}

interface SectionSchedule {
  sectionTitle: string;
  selectedOption: string;
  customDate?: Date;
}

@Component({
  selector: 'app-dripscheduledialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, FormsModule],
  templateUrl: './dripscheduledialog.component.html',
  styleUrls: ['./dripscheduledialog.component.scss'],
})
export class DripscheduledialogComponent {
  releaseOptions: ReleaseOption[] = [
    { value: 'immediately', label: 'Default - Immediately' },
    { value: 'after_published', label: 'Set up content after published' },
    { value: 'specific_date', label: 'Set up content on specific date' },
  ];

  sectionSchedules: SectionSchedule[] = [];
  showDropdown: boolean[] = [];

  constructor(
    public dialogRef: MatDialogRef<DripscheduledialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    // Initialize section schedules based on learning plan contents
    this.initializeSectionSchedules();
  }

  initializeSectionSchedules(): void {
    if (this.data && this.data.contents && Array.isArray(this.data.contents)) {
      // Initialize sections based on actual learning plan contents
      this.sectionSchedules = this.data.contents.map(
        (content: any, index: number) => ({
          sectionTitle: `Section ${index + 1}: ${
            content.title || 'Untitled Section'
          }`,
          selectedOption: 'immediately',
        })
      );
    } else {
      // Fallback if no content data is provided
      this.sectionSchedules = [
        {
          sectionTitle: 'Section 1: Name of the Section',
          selectedOption: 'immediately',
        },
      ];
    }

    // Initialize dropdown states
    this.showDropdown = new Array(this.sectionSchedules.length).fill(false);
  }

  toggleDropdown(sectionIndex: number): void {
    // Close all other dropdowns
    for (let i = 0; i < this.showDropdown.length; i++) {
      if (i !== sectionIndex) {
        this.showDropdown[i] = false;
      }
    }

    // Toggle the current dropdown
    this.showDropdown[sectionIndex] = !this.showDropdown[sectionIndex];
  }

  selectOption(option: ReleaseOption, sectionIndex: number): void {
    this.sectionSchedules[sectionIndex].selectedOption = option.value;
    this.showDropdown[sectionIndex] = false;
  }

  getSelectedOptionLabel(selectedValue: string): string {
    const option = this.releaseOptions.find(
      (opt) => opt.value === selectedValue
    );
    return option ? option.label : 'Default - Immediately';
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onSaveSchedule(): void {
    const scheduleData = {
      sectionSchedules: this.sectionSchedules,
    };
    this.dialogRef.close(scheduleData);
  }

  closeAllDropdowns(): void {
    for (let i = 0; i < this.showDropdown.length; i++) {
      this.showDropdown[i] = false;
    }
  }
}
