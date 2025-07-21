import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  PLATFORM_ID,
} from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { UtilityService } from '../../non-http/utility.service';
import { UsertokenService } from '../../http/usertoken.service';
import { UserInfo } from '../../models/userinfo';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { LearningplanService } from '../../http/learningplan.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../toastr/commonsnackbar/commonsnackbar.component';
import posthog from 'posthog-js';

@Component({
  selector: 'app-learning-plan-card',
  imports: [MatMenuModule, DatePipe],
  templateUrl: './learning-plan-card.component.html',
  styleUrl: './learning-plan-card.component.scss',
})
export class LearningPlanCardComponent implements OnInit {
  public utilitySVC = inject(UtilityService);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);
  private learningPlanSVC = inject(LearningplanService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  title!: string;
  status!: string;
  timePerWeek!: string;
  userCount!: number;
  dueDate!: string;
  @Input() planDetails!: any;
  @Output() onDelete = new EventEmitter<any>();
  @Output() onPause = new EventEmitter<any>();
  @Output() onManageAudience = new EventEmitter<any>();
  @Output() onDuplicate = new EventEmitter<any>();
  @Input() learningPlanStatus = null;
  @Input() isPersonalPlan = false;
  @Input() kind = 'ONGOING';
  public currentUser: UserInfo;

  constructor() {}
  ngOnInit(): void {
    this.title = this.planDetails.title;
    this.status = this.planDetails.status;
    console.log(this.planDetails);
    this.timePerWeek = this.planDetails.timePerWeek;
    this.userCount = this.planDetails.userCount;
    this.dueDate = this.planDetails.dueDate;
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
        // PostHog: Track course_started event
        const orgDetails = JSON.parse(
          localStorage.getItem('organisationDetails')
        );
        posthog.capture('course_started', {
          user_id: x?.payload?.user?.id,
          team_id: this.planDetails?.team_id,
          course_id: this.planDetails.learningPlanId,
          learning_plan_id: this.planDetails.learningPlanId,
          course_title: this.planDetails.title,
          status: this.planDetails.status,
        });
        // If course is completed, track course_completed event
        if (this.planDetails.status === 'COMPLETED') {
          posthog.capture('course_completed', {
            user_id: x?.payload?.user?.id,
            team_id: this.planDetails?.team_id,
            course_id: this.planDetails.learningPlanId,
            course_title: this.planDetails.title,
            completed: true,
            learning_plan_id: this.planDetails.learningPlanId,
            org_name: orgDetails?.name,
            org_id: orgDetails?.id,
          });
        }
      });
    }
  }

  redirectTo(event) {
    if (
      !(
        event.target?.classList.contains('menu-button') ||
        event.target?.classList.contains('menu-button-svg') ||
        event.target?.closest('.mat-mdc-menu-trigger')
      )
    ) {
      this.router.navigate([
        `/learning-plans/details/${this.planDetails.learningPlanId}`,
      ]);
    }
  }

  onDeleteLearningPlan(id: string) {
    this.onDelete.emit(id);
  }

  onPauseLearningPlan(id: string) {
    this.onPause.emit(id);
  }

  onManageAudienceinLearningPlan(id: string) {
    this.onManageAudience.emit(id);
  }

  onDuplicateLearningPlan(id: string) {
    this.onDuplicate.emit(id);
  }

  exportScorm(learningPlanId: string): void {
    if (!learningPlanId) {
      this.showSnackbar('Error: Learning Plan ID is missing.', 'error');
      return;
    }

    this.showSnackbar('Exporting SCORM package...', 'info');

    this.learningPlanSVC.onExportScorm(learningPlanId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `scorm_export_${learningPlanId}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.showSnackbar('SCORM package downloaded successfully.', 'success');
      },
      error: (error) => {
        console.error('Error exporting SCORM:', error);
        this.showSnackbar(
          'Error exporting SCORM package. Please try again.',
          'error'
        );
      },
    });
  }

  onExportPDF(learningPlanId: string): void {
    if (!learningPlanId) {
      this.showSnackbar('Error: Learning Plan ID is missing.', 'error');
      return;
    }
    this.showSnackbar('Exporting PDF...', 'info');
    this.learningPlanSVC.onExportPDF(learningPlanId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `export${learningPlanId}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.showSnackbar('PDF downloaded successfully.', 'success');
      },
      error: (error) => {
        console.error('Error exporting SCORM:', error);
        this.showSnackbar('Error exporting PDF. Please try again.', 'error');
      },
    });
  }

  onExportXAPI(learningPlanId: string): void {
    if (!learningPlanId) {
      this.showSnackbar('Error: Learning Plan ID is missing.', 'error');
      return;
    }
    this.showSnackbar('Exporting xAPI package...', 'info');
    this.learningPlanSVC.onExportXAPI(learningPlanId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `xapi_export_${learningPlanId}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.showSnackbar('xAPI package downloaded successfully.', 'success');
      },
      error: (error) => {
        console.error('Error exporting xAPI:', error);
        this.showSnackbar(
          'Error exporting xAPI package. Please try again.',
          'error'
        );
      },
    });
  }

  private showSnackbar(
    message: string,
    type: 'success' | 'error' | 'info'
  ): void {
    this.snackBar.openFromComponent(CommonsnackbarComponent, {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      data: {
        message: message,
        type: type,
      },
      panelClass: 'll-snackbar',
    });
  }
}
