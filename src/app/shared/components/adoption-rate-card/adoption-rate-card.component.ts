import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ExportDropdownComponent, ExportFormat } from '../export-dropdown/export-dropdown.component';
import { ExportService } from '../../services/export.service';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-adoption-rate-card',
  standalone: true,
  imports: [CommonModule, NgChartsModule, NgxSkeletonLoaderModule, ExportDropdownComponent, MatTooltipModule],
  templateUrl: './adoption-rate-card.component.html',
  styleUrls: ['./adoption-rate-card.component.scss']
})
export class AdoptionRateCardComponent {
  @Input() activeLearners: number = 0;
  @Input() invitedLearners: number = 0;
  adoptionBarData: ChartData<'bar'> = {
    labels: ['Adoption Rate'],
    datasets: [
      {
        label: 'Active learners',
        data: [0],
        backgroundColor: '#7795FF',
        stack: 'a',
        borderRadius: [16, 0, 0, 16],
        borderSkipped: false
      },
      {
        label: 'Invited learners',
        data: [0],
        backgroundColor: '#EDEDED',
        stack: 'a',
        borderRadius: [0, 16, 16, 0],
        borderSkipped: false
      }
    ]
  };
  adoptionBarOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 12,
          boxHeight: 12,
          padding: 15,
          color: '#1F2937',
          font: { size: 14, weight: 'bold' }
        }
      },
      tooltip: { enabled: true },
      datalabels: {
        display: true,
        font: { weight: 'bold', size: 16 },
        anchor: (ctx: any) => ctx.datasetIndex === 0 ? 'start' : 'end',
        align: (ctx: any) => ctx.datasetIndex === 0 ? 'left' : 'right',
        color: (ctx: any) => ctx.datasetIndex === 0 ? '#fff' : '#1F1F1F',
        formatter: (value: number) => value
      }
    },
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        stacked: true,
        display: false,
        min: 0
      },
      y: {
        stacked: true,
        display: false,
        ticks: { display: false }
      }
    },
    elements: {
      bar: {
        borderRadius: 16
      }
    }
  } as any;
  @Input() adoptionRate: number = 0;
  @Input() infoIconSvg: string | null = null;
  @Input() isLoading: boolean = false;
  @Input() lastUpdate: Date | null = new Date();
  @Output() refresh = new EventEmitter<void>();
  @Output() export = new EventEmitter<ExportFormat>();
  @Input() cardTitle: string = 'Adoption Rate:<br>Active vs Invited learners';
  selectedLegend: 'active' | 'invited' = 'active';
  readonly minBarWidthPercent = 20;
  showActive = true;
  showInvited = true;

  constructor(private exportService: ExportService) {}

  ngOnChanges() {
    // Update chart data dynamically
    const active = this.activeLearners;
    const invited = this.invitedLearners;
    this.adoptionBarData.datasets[0].data = [active];
    this.adoptionBarData.datasets[1].data = [Math.max(invited - active, 0)];
    // Set x-axis max to total invited for proper scaling
    if (this.adoptionBarOptions.scales && this.adoptionBarOptions.scales['x']) {
      (this.adoptionBarOptions.scales['x'] as any).max = invited > 0 ? invited : 1;
    }
  }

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

  get total(): number {
    return this.activeLearners + this.invitedLearners;
  }

  get activeWidth(): number {
    if (this.showActive && this.showInvited) {
      if (this.activeLearners === 0) return this.minBarWidthPercent;
      return (this.activeLearners / this.total) * 100;
    } else if (this.showActive && !this.showInvited) {
      return 100;
    } else {
      return 0;
    }
  }

  get invitedWidth(): number {
    if (this.showActive && this.showInvited) {
      if (this.invitedLearners === 0) return this.minBarWidthPercent;
      return (this.invitedLearners / this.total) * 100;
    } else if (!this.showActive && this.showInvited) {
      return 100;
    } else {
      return 0;
    }
  }

  toggleLegend(type: 'active' | 'invited') {
    if (type === 'active') {
      this.showActive = !this.showActive;
    } else {
      this.showInvited = !this.showInvited;
    }
    // Prevent both from being off
    if (!this.showActive && !this.showInvited) {
      this.showActive = true;
      this.showInvited = true;
    }
  }
} 