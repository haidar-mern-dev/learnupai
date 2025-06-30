import { Component, Input, ViewChild, ElementRef, AfterViewInit, Output, EventEmitter } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule, BaseChartDirective } from 'ng2-charts';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-completed-courses-card',
  standalone: true,
  imports: [CommonModule, NgChartsModule, MatIconModule, MatTooltipModule],
  templateUrl: './completed-courses-card.component.html',
  styleUrls: ['./completed-courses-card.component.scss']
})
export class CompletedCoursesCardComponent implements AfterViewInit {
  @Input() completedBarData!: ChartData<'bar'>;
  @Input() completedBarOptions!: ChartOptions<'bar'>;
  @Input() infoIconSvg: string | null = null;
  @Input() period: 'daily' | 'weekly' = 'daily';
  @Output() periodChange = new EventEmitter<'daily' | 'weekly'>();
  @ViewChild('completedBarCanvas') completedBarCanvas!: ElementRef<HTMLCanvasElement>;

  togglePeriod() {
    const newPeriod = this.period === 'daily' ? 'weekly' : 'daily';
    this.periodChange.emit(newPeriod);
  }

  ngAfterViewInit(): void {
    // Optionally handle gradient logic here if needed
  }
} 