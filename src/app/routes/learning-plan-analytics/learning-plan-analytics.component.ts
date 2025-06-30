import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ViewChild,
  ElementRef,
  OnInit,
  PLATFORM_ID,
  Inject,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ChartType, ChartOptions, ChartData } from 'chart.js';
import { NgChartsModule, BaseChartDirective } from 'ng2-charts';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart } from 'chart.js';
import { INFO_ICON_SVG } from '../../shared/icons';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AnalyticsService } from '../../shared/http/analytics.service';
import { UsertokenService } from '../../shared/http/usertoken.service';
import { OrganisationsService } from '../../shared/http/organisations.service';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { TeamMembersCardComponent } from '../../shared/components/team-members-card';
import { QuizPassFailCardComponent } from '../../shared/components/quiz-pass-fail-card';
import { AdoptionRateCardComponent } from '../../shared/components/adoption-rate-card';
import { CompletedCoursesCardComponent } from '../../shared/components/completed-courses-card';
import {
  TimeTrackingCardComponent,
  TimeTrackingType,
} from '../../shared/components/time-tracking-card/time-tracking-card.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { LearningPlanTrainingComponent } from '../../shared/components/learning-plan-training/learning-plan-training.component';
import { LearningTeamMembersStaticsComponent } from '../../shared/components/learning-team-members-statics/learning-team-members-statics.component';
import { TeamCompletedAnalyticsComponent } from '../../shared/components/team-completed-analytics/team-completed-analytics.component';
Chart.register(ChartDataLabels);

@Component({
  selector: 'app-learning-plan-analytics',
  standalone: true,
  imports: [
    CommonModule,
    NgChartsModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressBarModule,
    TeamMembersCardComponent,
    QuizPassFailCardComponent,
    AdoptionRateCardComponent,
    CompletedCoursesCardComponent,
    TimeTrackingCardComponent,
    NgxSkeletonLoaderModule,
    LearningPlanTrainingComponent,
    LearningTeamMembersStaticsComponent,
    TeamCompletedAnalyticsComponent,
  ],
  templateUrl: './learning-plan-analytics.component.html',
  styleUrl: './learning-plan-analytics.component.scss',
})
export class LearningPlanAnalyticsComponent implements AfterViewInit, OnInit {
  @ViewChild('completedBarCanvas')
  completedBarCanvas!: ElementRef<HTMLCanvasElement>;
  infoIconSvg: string;
  private analyticsService = inject(AnalyticsService);
  private userTokenSVC = inject(UsertokenService);
  private organisationSVC = inject(OrganisationsService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  showExportPopup: boolean = false;
  selectedExportFormat: string = 'CSV'; // Default to CSV
  currentUser: any;
  organisationDetails: any;
  teamListPayload = {
    organizationId: null,
    searchKey: null,
  };

  isLoading: boolean = true;
  lastUpdate: Date | null = null;

  public Math = Math;

  // Toggles for completed courses and time tracking
  selectedPeriod: 'daily' | 'weekly' = 'daily';
  selectedTrackingPeriod: 'daily' | 'weekly' = 'daily';
  legendActive: 'learner' | 'team' | 'both' = 'learner';
  private lastApiResponse: any = null;

  // Adoption rate value from API
  adoptionRate: number = 0;

  // Chart data
  startedPercent = 0;
  completedPercent = 0;
  quizDoughnutData: ChartData<'doughnut'> = {
    labels: ['Pass Rate', 'Fail Rate'],
    datasets: [
      {
        data: [0, 0],
        backgroundColor: ['#2563EB', '#7894fc'],
        borderColor: ['#fff', '#fff'],
        borderWidth: 4,
        borderJoinStyle: 'round',
        borderAlign: 'center',
      },
    ],
  };
  quizDoughnutOptions: ChartOptions<'doughnut'> = {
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
          font: { size: 12, weight: 'bold' },
        },
      },
      tooltip: { enabled: true },
      datalabels: { display: false },
    },
    layout: { padding: { bottom: 0 } },
    maintainAspectRatio: false,
    responsive: true,
  };
  completedBarData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {
        label: '% of course content completed',
        data: [],
        backgroundColor: '#083DF5',
        borderRadius: 4,
      },
      {
        label: 'Progress tracking over time',
        data: [],
        backgroundColor: '#7795FF',
        borderRadius: 4,
      },
    ],
  };
  completedBarOptions: ChartOptions<'bar'> = {
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        align: 'center',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
          boxWidth: 10,
          boxHeight: 10,
          color: '#1F2937',
          font: { size: 12 },
        },
      },
      tooltip: { enabled: true },
      datalabels: { display: false },
    },
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { display: false },
        ticks: { display: true },
        border: { display: false },
      },
      y: {
        grid: { display: true },
        min: 0,
        max: 100,
        ticks: {
          callback: (value) => value + '%',
        },
        border: { display: false },
      },
    },
    elements: {
      bar: {
        borderWidth: 0,
        borderRadius: 4,
      },
    },
    datasets: {
      bar: {
        barPercentage: 0.4,
        categoryPercentage: 0.8,
      },
    },
  } as any;
  trackingLineData: ChartData<'line'> = {
    labels: [],
    datasets: [
      {
        label: 'Average time spent /member',
        data: [],
        borderColor: '#7795FF',
        backgroundColor: '#7795FF',
        pointBackgroundColor: '#7795FF',
        pointBorderColor: '#7795FF',
        pointRadius: 5,
        pointHoverRadius: 6,
        fill: false,
        tension: 0.4,
        borderWidth: 2,
      },
      {
        label: 'Average time spent per total team',
        data: [],
        borderColor: '#083DF5',
        backgroundColor: '#083DF5',
        pointBackgroundColor: '#083DF5',
        pointBorderColor: '#083DF5',
        pointRadius: 5,
        pointHoverRadius: 6,
        fill: false,
        tension: 0.4,
        borderWidth: 2,
      },
    ],
  };
  trackingLineOptions: ChartOptions<'line'> = {
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        align: 'center',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
          boxWidth: 10,
          boxHeight: 10,
          color: '#1F2937',
          font: { size: 12 },
        },
      },
      tooltip: { enabled: true },
      datalabels: { display: false },
    },
    responsive: true,
    scales: {
      x: {
        grid: { display: false },
        ticks: { display: true },
        border: { display: false },
      },
      y: {
        min: 0,
        max: 35,
        ticks: {
          stepSize: 5,
          color: '#6B7280',
          font: { size: 11 },
        },
        grid: {
          drawTicks: false,
          color: '#E5E7EB',
        },
        border: { display: false },
      },
    },
    elements: {
      point: {
        radius: 4,
        hoverRadius: 5,
      },
      line: {
        tension: 0.4,
      },
    },
  };

  public members: any[] = [];
  public learningPlanId: string = '68484ff7fc59ea162fc5c799'; // Set to the correct value or make dynamic

  quizPerformance: any = {
    passRate: 0,
    failRate: 0,
    totalQuizzes: 0,
    totalPassed: 0,
    totalFailed: 0,
    averageScore: 0,
    ratingDistribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
  };

  teamMembersCompleted = {
    completedByTeam: 0,
    incompletedByTeam: 0,
    completionRateByTeam: 0,
  };

  selectedTrackingType: TimeTrackingType = { period: 'daily', view: 'learner' };

  constructor(private sanitizer: DomSanitizer) {
    this.infoIconSvg = INFO_ICON_SVG;
  }

  ngOnInit() {
    this.fetchLearningPlanAnalytics();

    // if (isPlatformBrowser(this.platformId)) {
    //   this.isLoading = true;
    //   this.userTokenSVC.currentUser.subscribe(user => {
    //     if (!user) {
    //       return;
    //     }
    //     this.currentUser = user;
    //     this.organisationDetails = JSON.parse(localStorage.getItem('organisationDetails'));
    //     if (this.organisationDetails) {
    //     } else {
    //       this.isLoading = false;
    //     }
    //   });
    // }
  }

  fetchLearningPlanAnalytics() {
    this.isLoading = true;
    const orgId = '6848444ffc59ea162fc5c585';
    this.analyticsService
      .getLearningPlanAnalytics(this.learningPlanId)
      .subscribe({
        next: (data: any) => {
          this.updateChartData(data);
          this.isLoading = false;
          this.lastUpdate = new Date();
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error fetching learning plan analytics:', error);
        },
      });
  }

  togglePeriod(newPeriod: 'daily' | 'weekly') {
    this.selectedPeriod = newPeriod;
    this.updateChartData(this.lastApiResponse);
  }

  toggleTrackingPeriod(newPeriod: 'daily' | 'weekly') {
    this.selectedTrackingPeriod = newPeriod;
    this.updateChartData(this.lastApiResponse);
  }

  setLegendActive(view: 'learner' | 'team' | 'both') {
    this.legendActive = view;
    // Optionally update chart visibility here if needed
  }

  onTrackingTypeChange(type: TimeTrackingType) {
    this.selectedTrackingType = type;
    this.updateChartData(this.lastApiResponse);
  }

  private updateChartData(data: any) {
    console.log('data', data);
    if (!data) return;
    this.lastApiResponse = data;
    const overview = data?.payload?.overview || {};
    // Set members for training card
    this.members =
      data.payload?.overview?.learningPlanInfo?.members ||
      data.payload?.members ||
      [];
    // Team Members
    this.startedPercent = overview.completionStats?.inProgress ?? 0;
    this.completedPercent = overview.completionStats?.completionRate ?? 0;
    // Adoption Rate (use completionRate as adoption rate)
    this.adoptionRate = overview.completionStats?.completionRate ?? 0;
    // Quiz Pass/Fail
    this.quizDoughnutData.datasets[0].data = [
      overview.quizPerformance?.passRate ?? 0,
      overview.quizPerformance?.failRate ?? 0,
    ];
    // Set quizPerformance for quiz-pass-fail-card
    this.quizPerformance = overview.quizPerformance ?? this.quizPerformance;
    // Completed Courses (daily/weekly)
    const dailyData =
      overview.learningPlanInfo?.members?.map((m: any) => ({
        date: m.lastUpdated?.slice(5, 10) ?? '',
        percentage: m.progress ?? 0,
        completions: m.status === 'COMPLETED' ? 1 : 0,
      })) ?? [];
    this.completedBarData.labels = dailyData.map((d: any) => d.date);
    if (this.selectedPeriod === 'daily') {
      this.completedBarData.datasets[0].data = dailyData.map(
        (d: any) => d.percentage ?? 0
      );
      this.completedBarData.datasets[1].data = dailyData.map(
        (d: any) => d.completions ?? 0
      );
    } else {
      // Weekly: average
      const weeklyPercentage =
        dailyData.reduce(
          (acc: number, curr: any) => acc + (curr.percentage ?? 0),
          0
        ) / (dailyData.length || 1);
      const weeklyCompletions =
        dailyData.reduce(
          (acc: number, curr: any) => acc + (curr.completions ?? 0),
          0
        ) / (dailyData.length || 1);
      this.completedBarData.datasets[0].data = Array(dailyData.length).fill(
        weeklyPercentage
      );
      this.completedBarData.datasets[1].data = Array(dailyData.length).fill(
        weeklyCompletions
      );
    }
    // Time Tracking
    const timeTracking = data?.payload?.overview?.timeTracking ?? {};
    const dailyTimeTrackingData = timeTracking.dailyData ?? [];
    const weeklyTimeTrackingData = timeTracking.weeklyData ?? [];
    const averageMetrics = timeTracking.averageMetrics ?? {};
    let chartLabels: string[] = [];
    let chartDatasets: any[] = [];
    if (this.selectedTrackingType.period === 'daily') {
      chartLabels = dailyTimeTrackingData.map((d: any) => d.day ?? '');
      chartDatasets = [
        {
          ...this.trackingLineData.datasets[0],
          data: dailyTimeTrackingData.map((d: any) => d.hours ?? 0),
        },
        {
          ...this.trackingLineData.datasets[1],
          data: dailyTimeTrackingData.map((d: any) => d.learners ?? 0),
        },
      ];
    } else if (this.selectedTrackingType.period === 'weekly') {
      chartLabels = weeklyTimeTrackingData.map((w: any) => w.week ?? '');
      chartDatasets = [
        {
          ...this.trackingLineData.datasets[0],
          data: weeklyTimeTrackingData.map((w: any) => w.hours ?? 0),
        },
        {
          ...this.trackingLineData.datasets[1],
          data: weeklyTimeTrackingData.map((w: any) => w.learners ?? 0),
        },
      ];
    } else if (this.selectedTrackingType.period === 'average') {
      chartLabels = ['Average'];
      chartDatasets = [
        {
          ...this.trackingLineData.datasets[0],
          data: [
            averageMetrics.dailyAverageMinutes
              ? averageMetrics.dailyAverageMinutes / 60
              : 0,
          ],
        },
        {
          ...this.trackingLineData.datasets[1],
          data: [averageMetrics.averageLearnersPerDay ?? 0],
        },
      ];
    }
    // Filter datasets based on view
    if (this.selectedTrackingType.view === 'learner') {
      chartDatasets[0].hidden = false;
      chartDatasets[1].hidden = true;
    } else if (this.selectedTrackingType.view === 'team') {
      chartDatasets[0].hidden = true;
      chartDatasets[1].hidden = false;
    } else {
      chartDatasets[0].hidden = false;
      chartDatasets[1].hidden = false;
    }
    this.trackingLineData = {
      ...this.trackingLineData,
      labels: chartLabels,
      datasets: chartDatasets,
    };
    // Team Completed Analytics
    this.teamMembersCompleted = overview.teamMembersCompleted ?? {
      completedByTeam: 0,
      incompletedByTeam: 0,
      completionRateByTeam: 0,
    };
  }

  ngAfterViewInit(): void {
    const canvas = this.completedBarCanvas?.nativeElement;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const height = canvas.height || 200;
    const gradientLarge = ctx.createLinearGradient(0, height, 0, 0);
    gradientLarge.addColorStop(0, '#F7F8FA');
    gradientLarge.addColorStop(1, '#7795FF');
    this.completedBarData.datasets[0].backgroundColor = '#083DF5';
    this.completedBarData.datasets[1].backgroundColor = gradientLarge;
    // Add datalabels config for adoptionBarOptions if needed
  }
}
