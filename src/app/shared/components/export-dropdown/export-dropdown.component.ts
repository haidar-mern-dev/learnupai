import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ExportFormat = 'CSV' | 'PDF';

@Component({
  selector: 'app-export-dropdown',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './export-dropdown.component.html',
  styleUrls: ['./export-dropdown.component.scss']
})
export class ExportDropdownComponent {
  @Input() buttonLabel: string = 'Export options';
  @Output() export = new EventEmitter<ExportFormat>();
  
  isExportOptionsVisible = false;
  selectedExportFormat: ExportFormat | null = null;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const exportPopup = target.closest('.export-options-popup');
    const exportBtn = target.closest('.export-btn');
    
    if (!exportPopup && !exportBtn) {
      this.isExportOptionsVisible = false;
    }
  }

  toggleExportOptions(event: MouseEvent) {
    event.stopPropagation();
    this.isExportOptionsVisible = !this.isExportOptionsVisible;
  }

  selectExportFormat(format: ExportFormat) {
    this.selectedExportFormat = format;
  }

  exportData() {
    if (!this.selectedExportFormat) {
      return;
    }
    
    this.export.emit(this.selectedExportFormat);
    this.isExportOptionsVisible = false;
  }
} 