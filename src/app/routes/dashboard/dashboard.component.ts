import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ViewChild, ElementRef, OnInit, PLATFORM_ID, Inject } from '@angular/core';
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
import { TimeTrackingCardComponent, TimeTrackingType } from '../../shared/components/time-tracking-card/time-tracking-card.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
Chart.register(ChartDataLabels);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgChartsModule, MatIconModule, MatTooltipModule, MatProgressBarModule, TeamMembersCardComponent, QuizPassFailCardComponent, AdoptionRateCardComponent, CompletedCoursesCardComponent, TimeTrackingCardComponent, NgxSkeletonLoaderModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements AfterViewInit, OnInit {
  @ViewChild('completedBarCanvas') completedBarCanvas!: ElementRef<HTMLCanvasElement>;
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

  // Add property to track active legend for Tracking Time, Frequency & Focus
  legendActive: 'learner' | 'team' | 'both' = 'learner';

  // Add new state management properties
  selectedPeriod: 'daily' | 'weekly' = 'daily';
  selectedTrackingType: TimeTrackingType = { period: 'daily', view: 'learner' };
  private lastApiResponse: any = null;

  // Adoption rate value from API
  adoptionRate: number = 0;

  // In the DashboardComponent class, add a property to hold quizPerformance:
  quizPerformance: any = {
    passRate: 0,
    failRate: 0,
    totalQuizzes: 0,
    totalPassed: 0,
    totalFailed: 0,
    averageScore: 0,
    ratingDistribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 }
  };

  constructor(private sanitizer: DomSanitizer) {
    this.infoIconSvg = INFO_ICON_SVG;
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.isLoading = true;
      this.userTokenSVC.currentUser.subscribe(user => {
        if (!user) {
          this.router.navigate(['/signin']);
          return;
        }
        this.fetchDashboardData();

        // this.currentUser = user;
        // this.organisationDetails = JSON.parse(localStorage.getItem('organisationDetails'));
        // if (this.organisationDetails) {
        //   this.teamListPayload.organizationId = this.organisationDetails.id;
        //   this.organisationSVC.onGetTeamList(this.teamListPayload).subscribe({
        //     next: (data: any) => {
        //       if (data.payload && data.payload.length > 0) {
        //         const teamId = data.payload[0].id;
        //       } else {
        //         this.isLoading = false;
        //       }
        //     },
        //     error: (error) => {
        //       this.isLoading = false;
        //       console.error('Error fetching team list:', error);
        //     }
        //   });
        // } else {
        //   this.isLoading = false;
        // }
      });
    }
  }

  fetchDashboardData() {
    this.isLoading = true;
    this.analyticsService.getTeamOverview('6848444ffc59ea162fc5c585').subscribe({
      next: (data: any) => {
        this.updateChartData(data);
        this.isLoading = false;
        this.lastUpdate = new Date();
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error fetching team overview:', error);
      }
    });
  }

  refreshDashboard() {
    this.fetchDashboardData();
  }

  private updateChartData(data: any) {
    console.log('updateChartData called', data);
    if (!data) return;
    
    this.lastApiResponse = data;

    // Team Members
    this.startedPercent = data?.payload?.teamMemberStats?.percentageStarted ?? 0;
    this.completedPercent = data?.payload?.teamMemberStats?.percentageCompleted ?? 0;

    // Quiz Pass/Fail
    this.quizDoughnutData.datasets[0].data = [
      data?.payload?.quizPerformance?.passRate ?? 0,
      data?.payload?.quizPerformance?.failRate ?? 0
    ];

    // Adoption Rate
    this.adoptionBarData.datasets[0].data = [data?.payload?.adoptionRate?.activeLearners ?? 0];
    this.adoptionBarData.datasets[1].data = [data?.payload?.adoptionRate?.invitedLearners ?? 0];
    // Set adoptionRate from API (try both possible locations)
    this.adoptionRate = data?.payload?.adoptionRate?.adoptionPercentage ?? data?.payload?.adoptionPercentage ?? 0;

    // Completed Courses
    const dailyData = data?.payload?.averageCompletedCourses?.dailyData ?? [];
    const weeklyData = data?.payload?.averageCompletedCourses?.weeklyData ?? [];
    
    if (this.selectedPeriod === 'daily') {
      this.completedBarData = {
        ...this.completedBarData,
        labels: dailyData.map((d: any) => d.date?.slice(5) ?? ''),
        datasets: [
          { ...this.completedBarData.datasets[0], data: dailyData.map((d: any) => d.percentage ?? 0) },
          { ...this.completedBarData.datasets[1], data: dailyData.map((d: any) => d.completions ?? 0) }
        ]
      };
    } else {
      this.completedBarData = {
        ...this.completedBarData,
        labels: weeklyData.map((w: any) => w.week ?? ''),
        datasets: [
          { ...this.completedBarData.datasets[0], data: weeklyData.map((w: any) => w.percentage ?? 0) },
          { ...this.completedBarData.datasets[1], data: weeklyData.map((w: any) => w.completions ?? 0) }
        ]
      };
    }
    console.log('completedBarData', this.selectedTrackingType.period);
    // Tracking Time, Frequency & Focus
    const timeTracking = data?.payload?.timeTrackingMetrics ?? {};
    const dailyTime = timeTracking.dailyData ?? [];
    const weeklyTime = timeTracking.weeklyData ?? [];
    const perLearnerData = timeTracking.perLearnerData ?? [];
    const totalTeamData = timeTracking.totalTeamData ?? null;
    const averageMetrics = timeTracking.averageMetrics ?? [];
    let chartLabels: string[] = [];
    let chartDatasets: any[] = [];

    if (this.selectedTrackingType.period === 'daily') {
      chartLabels = dailyTime.map((d: any) => d.day ?? '');
      chartDatasets = [
        { ...this.trackingLineData.datasets[0], label: 'Hours', data: dailyTime.map((d: any) => d.hours ?? 0) },
        { ...this.trackingLineData.datasets[1], label: 'Learners', data: dailyTime.map((d: any) => d.learners ?? 0) }
      ];
    } else if (this.selectedTrackingType.period === 'weekly') {
      chartLabels = weeklyTime.map((w: any) => w.week ?? '');
      chartDatasets = [
        { ...this.trackingLineData.datasets[0], label: 'Hours', data: weeklyTime.map((w: any) => w.hours ?? 0) },
        { ...this.trackingLineData.datasets[1], label: 'Learners', data: weeklyTime.map((w: any) => w.learners ?? 0) }
      ];
    } else if (this.selectedTrackingType.period === 'average') {
      chartLabels = averageMetrics.map((m: any) => m.metric ?? '');
      chartDatasets = [
        { ...this.trackingLineData.datasets[0], label: 'Value', data: averageMetrics.map((m: any) => m.value ?? 0) }
      ];
    }
    // Now filter by view
    if (this.selectedTrackingType.view === 'learner') {
      // Show only the first dataset (hours or value)
      if (chartDatasets[0]) chartDatasets[0].hidden = false;
      if (chartDatasets[1]) chartDatasets[1].hidden = true;
    } else if (this.selectedTrackingType.view === 'team') {
      // Show only the second dataset (learners)
      if (chartDatasets[0]) chartDatasets[0].hidden = true;
      if (chartDatasets[1]) chartDatasets[1].hidden = false;
    } else {
      // Show both
      if (chartDatasets[0]) chartDatasets[0].hidden = false;
      if (chartDatasets[1]) chartDatasets[1].hidden = false;
    }
    this.trackingLineData = {
      ...this.trackingLineData,
      labels: chartLabels,
      datasets: chartDatasets
    };

    // Set quizPerformance from API:
    this.quizPerformance = data?.payload?.quizPerformance ?? this.quizPerformance;
  }

  openExportPopup() {
    this.showExportPopup = !this.showExportPopup;
    console.log('openExportPopup called', this.showExportPopup);
  }

  setExportFormat(format: string) {
    this.selectedExportFormat = format;
  }

  // Team members statics
  startedPercent = 82;
  completedPercent = 100;

  // Average quiz Pass/Fail Rate (Doughnut)
  quizDoughnutData: ChartData<'doughnut'> = {
    labels: ['Pass Rate', 'Fail Rate'],
    datasets: [{
      data: [70, 30],
      backgroundColor: ['#2563EB', '#7894fc'],
      borderColor: ['#fff', '#fff'],
      borderWidth: 4,
      borderJoinStyle: 'round',
      borderAlign: 'center',
    }]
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
          font: { size: 12, weight: 'bold' }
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

  // Adoption Rate (Horizontal Bar)
  adoptionBarData: ChartData<'bar'> = {
    labels: ['Adoption Rate'],
    datasets: [
      {
        label: 'Active learners',
        data: [120], // This should be set dynamically
        backgroundColor: '#7795FF', // Figma blue
        stack: 'a',
        borderRadius: [16, 0, 0, 16],
        borderSkipped: false
      },
      {
        label: 'Invited learners',
        data: [80], // This should be invited - active
        backgroundColor: '#EDEDED', // Figma light gray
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
        min: 0,
        // max should be sum of active + invited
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

  // Average completed courses (Bar)
  completedBarData: ChartData<'bar'> = {
    labels: ['Mon', 'Thu', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: '% of course content completed',
        data: [5, 5, 10, 15, 0, 60, 0],
        backgroundColor: '#083DF5', // Will be replaced with gradient in ngAfterViewInit
        borderRadius: 4
      },
      {
        label: 'Progress tracking over time',
        data: [10, 10, 20, 45, 50, 100, 100],
        backgroundColor: '#7795FF', // Will be replaced with gradient
        borderRadius: 4
      }
    ]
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
          font: { size: 12 }
        }
      },
      tooltip: { enabled: true },
      datalabels: { display: false }
    },
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { display: false },
        ticks: { display: true },
        border: { display: false }
      },
      y: {
        grid: { display: true },
        min: 0,
        max: 100,
        ticks: {
          callback: (value) => value + '%'
        },
        border: { display: false }
      }
    },
    elements: {
      bar: {
        borderWidth: 0,
        borderRadius: 4
      }
    },
    datasets: {
      bar: {
        barPercentage: 0.4,
        categoryPercentage: 0.8
      }
    }
  } as any;

  // Line Chart
  trackingLineData: ChartData<'line'> = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Average time spent /learner',
        data: [5, 5, 10, 15, 0, 25, 10],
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
        data: [3, 4, 6, 10, 0, 20, 8],
        borderColor: '#083DF5',
        backgroundColor: '#083DF5',
        pointBackgroundColor: '#083DF5',
        pointBorderColor: '#083DF5',
        pointRadius: 5,
        pointHoverRadius: 6,
        fill: false,
        tension: 0.4,
        borderWidth: 2,
      }
    ]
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
          font: { size: 12 }
        }
      },
      tooltip: { enabled: true },
      datalabels: { display: false }
    },
    responsive: true,
    scales: {
      x: {
        grid: { display: false },
        ticks: { display: true },
        border: { display: false }
      },
      y: {
        min: 0,
        max: 35,
        ticks: {
          stepSize: 5,
          color: '#6B7280',
          font: { size: 11 }
        },
        grid: {
          drawTicks: false,
          color: '#E5E7EB'
        },
        border: { display: false }
      }
    },
    elements: {
      point: {
        radius: 4,
        hoverRadius: 5
      },
      line: {
        tension: 0.4
      }
    }
  };
  

  ngAfterViewInit(): void {
    const canvas = this.completedBarCanvas?.nativeElement;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const height = canvas.height || 200;

    // Large bar gradient: #F7F8FA → #7795FF
    const gradientLarge = ctx.createLinearGradient(0, height, 0, 0);
    gradientLarge.addColorStop(0, '#F7F8FA');
    gradientLarge.addColorStop(1, '#7795FF');

    // Apply colors
    this.completedBarData.datasets[0].backgroundColor = '#083DF5'; // Small bar solid color
    this.completedBarData.datasets[1].backgroundColor = gradientLarge;

    // Add datalabels config for adoptionBarOptions
    (this.adoptionBarOptions.plugins as any).datalabels = {
      display: true,
      font: { weight: 'bold', size: 16 },
      anchor: (ctx: any) => ctx.datasetIndex === 0 ? 'start' : 'end',
      align: (ctx: any) => ctx.datasetIndex === 0 ? 'left' : 'right',
      color: (ctx: any) => ctx.datasetIndex === 0 ? '#1F1F1F' : '#fff',
      formatter: (value: number) => value
    };
  }

  get activeLearnersValue(): number {
    const data = this.adoptionBarData.datasets[0].data;
    if (Array.isArray(data)) {
      return typeof data[0] === 'number' ? data[0] : 0;
    }
    return typeof data === 'number' ? data : 0;
  }
  get invitedLearnersValue(): number {
    const data = this.adoptionBarData.datasets[1].data;
    if (Array.isArray(data)) {
      return typeof data[0] === 'number' ? data[0] : 0;
    }
    return typeof data === 'number' ? data : 0;
  }

  setLegendActive(view: 'learner' | 'team' | 'both') {
    this.legendActive = view;
  }

  togglePeriod(newPeriod: 'daily' | 'weekly') {
    this.selectedPeriod = newPeriod;
    this.updateChartData(this.lastApiResponse);
  }

  onTrackingTypeChange(type: TimeTrackingType) {
    this.selectedTrackingType = type;
    this.updateChartData(this.lastApiResponse);
    console.log('TrackingType changed:', type.period, type.view);
  }
}
