import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-quiz-pass-fail-card',
  standalone: true,
  imports: [NgChartsModule, MatTooltipModule],
  templateUrl: './quiz-pass-fail-card.component.html',
  styleUrls: ['./quiz-pass-fail-card.component.scss']
})
export class QuizPassFailCardComponent implements OnChanges {
  @Input() quizPerformance: any = {
    passRate: 0,
    failRate: 0,
    totalQuizzes: 0,
    totalPassed: 0,
    totalFailed: 0,
    averageScore: 0,
    ratingDistribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 }
  };
  @Input() infoIconSvg: string | null = null;

  public displayChartData!: ChartData<'doughnut'>;
  public displayChartOptions!: ChartOptions<'doughnut'>;
  public passRateVisible: boolean = true;
  public failRateVisible: boolean = true;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['quizPerformance']) {
      this.updateChart();
    }
  }

  get passRate(): number {
    return this.quizPerformance?.passRate ?? 0;
  }
  get failRate(): number {
    return this.quizPerformance?.failRate ?? 0;
  }

  private updateChart(): void {
    const passRate = this.quizPerformance?.passRate ?? 0;
    const failRate = this.quizPerformance?.failRate ?? 0;

    if (passRate === 0 && failRate === 0) {
      this.displayChartData = {
        labels: ['Pass Rate', 'Fail Rate'],
        datasets: [{
          data: [50, 50],
          backgroundColor: ['#E5E7EB', '#F3F4F6'],
          borderColor: ['#fff', '#fff'],
          borderWidth: 4,
          borderJoinStyle: 'round',
          borderAlign: 'center',
        }]
      };
      this.displayChartOptions = {
        cutout: '40%',
        rotation: -90,
        circumference: 180,
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
          datalabels: { display: false }
        },
        maintainAspectRatio: false,
        responsive: true
      };
    } else {
      this.displayChartData = {
        labels: ['Pass Rate', 'Fail Rate'],
        datasets: [{
          data: [passRate, failRate],
          backgroundColor: ['#2563EB', '#7894fc'],
          borderColor: ['#fff', '#fff'],
          borderWidth: 4,
          borderJoinStyle: 'round',
          borderAlign: 'center',
        }]
      };
      this.displayChartOptions = {
        cutout: '50%',
        rotation: -90,
        circumference: 180,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            align: 'center',
            fullSize: true,
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 10,
              boxHeight: 10,
              padding: 5,
              color: '#1F2937',
              font: { size: 12, weight: 'bold' }
            },
            onClick: (e, legendItem, legend) => {
              const index = legendItem.index;
              const chart = legend.chart;
              chart.toggleDataVisibility(index);
              chart.update();

              if (index === 0) {
                this.passRateVisible = chart.getDataVisibility(index);
              } else if (index === 1) {
                this.failRateVisible = chart.getDataVisibility(index);
              }
            }
          },
          tooltip: { enabled: true },
          datalabels: { display: false }
        },
        layout: {
          padding: {
            bottom: 0
          }
        },
        maintainAspectRatio: false,
        responsive: true
      };
    }
  }
} 