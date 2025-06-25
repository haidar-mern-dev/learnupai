import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ExportDropdownComponent, ExportFormat } from '../export-dropdown/export-dropdown.component';
import { ExportService } from '../../services/export.service';

@Component({
  selector: 'app-adoption-rate-card',
  standalone: true,
  imports: [CommonModule, NgChartsModule, NgxSkeletonLoaderModule, ExportDropdownComponent],
  templateUrl: './adoption-rate-card.component.html',
  styleUrls: ['./adoption-rate-card.component.scss']
})
export class AdoptionRateCardComponent {
  @Input() activeLearners: number = 0;
  @Input() invitedLearners: number = 0;
  @Input() adoptionBarData!: ChartData<'bar'>;
  @Input() adoptionBarOptions!: ChartOptions<'bar'>;
  @Input() adoptionRate: number = 0;
  @Input() infoIconSvg: string | null = null;
  @Input() isLoading: boolean = false;
  @Input() lastUpdate: Date | null = new Date();
  @Output() refresh = new EventEmitter<void>();
  @Output() export = new EventEmitter<ExportFormat>();
  @Input() cardTitle: string = 'Adoption Rate:<br>Active vs Invited learners';

  constructor(private exportService: ExportService) {}

  onRefresh() {
    this.refresh.emit();
  }

  handleExport(format: ExportFormat) {
    // this.export.emit(format);
    this.exportService.exportLearningPlanAnalytics(format.toLowerCase()).subscribe({
      next: (response: any) => {
        this.exportService.downloadExportedFile(response, format, 'feedback-summary-export');
      },
      error: (err) => {
        console.error('Error exporting data:', err);
      }
    });
  }

  get formattedLastUpdate(): string {
    if (!this.lastUpdate) return '';
    const date = this.lastUpdate;
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const result = `Last update at ${hour12}:${minutes}${ampm}\n${day}.${month}.${year}`;
    return result;
  }
} 