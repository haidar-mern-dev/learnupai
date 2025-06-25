import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { MatIconModule } from '@angular/material/icon';
import { NgClass } from '@angular/common';

export type TimeTrackingType = {
  period: 'daily' | 'weekly' | 'average';
  view: 'learner' | 'team' | 'both';
};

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
  @Input() selectedType: TimeTrackingType = { period: 'daily', view: 'learner' };
  @Output() selectedTypeChange = new EventEmitter<TimeTrackingType>();

  onSelectPeriod(period: 'daily' | 'weekly' | 'average') {
    if (this.selectedType.period !== period) {
      this.selectedType = { ...this.selectedType, period };
      this.selectedTypeChange.emit(this.selectedType);
    }
  }

  onSelectView(view: 'learner' | 'team' | 'both') {
    if (this.selectedType.view !== view) {
      this.selectedType = { ...this.selectedType, view };
      this.selectedTypeChange.emit(this.selectedType);
    }
  }
}
