import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { MatIconModule } from '@angular/material/icon';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-time-tracking-card',
  standalone: true,
  imports: [NgChartsModule, MatIconModule, NgClass],
  templateUrl: './time-tracking-card.component.html',
  styleUrls: ['./time-tracking-card.component.scss']
})
export class TimeTrackingCardComponent {
  @Input() trackingLineData!: ChartData<'line'>;
  @Input() trackingLineOptions!: ChartOptions<'line'>;
  @Input() infoIconSvg: string | null = null;
  @Input() period: 'daily' | 'weekly' = 'daily';
  @Output() periodChange = new EventEmitter<'daily' | 'weekly'>();

  activeLegend: 'learner' | 'team' | 'both' = 'learner';
  showAverage: boolean = false;

  togglePeriod() {
    const newPeriod = this.period === 'daily' ? 'weekly' : 'daily';
    this.periodChange.emit(newPeriod);
  }

  toggleAverage() {
    this.showAverage = !this.showAverage;
    // Here you can update chart to show/hide average line
  }

  setActiveLegend(type: 'learner' | 'team' | 'both') {
    this.activeLegend = type;
    // Update chart visibility based on legend selection
    if (this.trackingLineData && this.trackingLineData.datasets) {
      if (type === 'learner') {
        this.trackingLineData.datasets[0].hidden = false;
        this.trackingLineData.datasets[1].hidden = true;
      } else if (type === 'team') {
        this.trackingLineData.datasets[0].hidden = true;
        this.trackingLineData.datasets[1].hidden = false;
      } else {
        this.trackingLineData.datasets[0].hidden = false;
        this.trackingLineData.datasets[1].hidden = false;
      }
    }
  }
}
