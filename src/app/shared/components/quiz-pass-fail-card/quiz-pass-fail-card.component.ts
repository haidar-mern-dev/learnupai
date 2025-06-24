import { Component, Input } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';

@Component({
  selector: 'app-quiz-pass-fail-card',
  standalone: true,
  imports: [NgChartsModule],
  templateUrl: './quiz-pass-fail-card.component.html',
  styleUrls: ['./quiz-pass-fail-card.component.scss']
})
export class QuizPassFailCardComponent {
  @Input() passRate: number = 0;
  @Input() failRate: number = 0;
  @Input() chartData!: ChartData<'doughnut'>;
  @Input() chartOptions!: ChartOptions<'doughnut'>;
  @Input() infoIconSvg: string | null = null;

  get displayChartData(): ChartData<'doughnut'> {
    if (this.passRate === 0 && this.failRate === 0) {
      return {
        labels: ['Pass Rate', 'Fail Rate'],
        datasets: [{
          data: [50, 50],
          backgroundColor: ['#E5E7EB', '#F3F4F6'], // neutral greys
          borderColor: ['#fff', '#fff'],
          borderWidth: 4,
          borderJoinStyle: 'round',
          borderAlign: 'center',
        }]
      };
    }
    return this.chartData;
  }

  get displayChartOptions(): ChartOptions<'doughnut'> {
    if (this.passRate === 0 && this.failRate === 0) {
      return {
        ...this.chartOptions,
        cutout: '40%', // less cutout, more visible arc
      };
    }
    return this.chartOptions;
  }
} 