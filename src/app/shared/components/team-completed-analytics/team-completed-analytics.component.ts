import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ExportDropdownComponent, ExportFormat } from '../export-dropdown/export-dropdown.component';
import { ExportService } from '../../services/export.service';

@Component({
  selector: 'app-team-completed-analytics',
  standalone: true,
  imports: [CommonModule, NgChartsModule, NgxSkeletonLoaderModule, MatTooltipModule, ExportDropdownComponent],
  templateUrl: './team-completed-analytics.component.html',
  styleUrls: ['./team-completed-analytics.component.scss']
})
export class TeamCompletedAnalyticsComponent {
  @Input() activeLearners: number = 0;
  @Input() invitedLearners: number = 0;
  @Input() adoptionBarData!: ChartData<'bar'>;
  @Input() adoptionBarOptions!: ChartOptions<'bar'>;
  @Input() adoptionRate: number = 0;
  @Input() infoIconSvg: string | null = null;
  @Input() isLoading: boolean = false;
  @Input() lastUpdate: Date | null = new Date();
  @Output() refresh = new EventEmitter<void>();
  @Input() cardTitle: string = 'Adoption Rate:<br>Active vs Invited learners';
  @Input() completedByTeam: number = 0;
  @Input() incompletedByTeam: number = 0;
  @Input() completionRate: number = 0; // percent
  @Input() incompletionRate: number = 0; // percent

  activeLegend: 'completed' | 'incompleted' | null = 'completed';

  constructor(private exportService: ExportService) {}

  onRefresh() {
    this.refresh.emit();
  }

  get formattedLastUpdate(): string {
    console.log('formattedLastUpdate called, lastUpdate:', this.lastUpdate);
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
    console.log('formattedLastUpdate result:', result);
    return result;
  }

  setActiveLegend(legend: 'completed' | 'incompleted') {
    if (this.activeLegend === legend) {
      this.activeLegend = null; // Deselect if already active
    } else {
      this.activeLegend = legend;
    }
  }

  handleExport(format: ExportFormat) {
    this.exportService.exportLearningPlanAnalytics(format.toLowerCase()).subscribe({
      next: (response: any) => {
        this.exportService.downloadExportedFile(response, format, 'team-members-completed-export');
      },
      error: (err) => {
        console.error('Error exporting data:', err);
      }
    });
  }
} 