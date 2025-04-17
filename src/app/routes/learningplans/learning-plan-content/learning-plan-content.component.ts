import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { LearningPlanContentListCardComponent } from '../../../shared/components/learning-plan-content-list-card/learning-plan-content-list-card.component';
import { LearningplanService } from '../../../shared/http/learningplan.service';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FirebaseService } from '../../../shared/http/firebase.service';
import { UserInfo } from '../../../shared/models/userinfo';
import { UsertokenService } from '../../../shared/http/usertoken.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { UtilityService } from '../../../shared/non-http/utility.service';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageaudiencedialogComponent } from '../../../shared/components/matdialogs/manageaudience/manageaudiencedialog.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-learning-plan-content',
  imports: [
    LearningPlanContentListCardComponent,
    NgxSkeletonLoaderModule,
    MatTooltipModule,
    DatePipe,
  ],
  templateUrl: './learning-plan-content.component.html',
  styleUrl: './learning-plan-content.component.scss',
})
export class LearningPlanContentComponent implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private learningPlanSVC = inject(LearningplanService);
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  private firebaseSVC = inject(FirebaseService);
  private userTokenSVC = inject(UsertokenService);
  public utilitySVC = inject(UtilityService);
  public dialog = inject(MatDialog);

  public learningPlanId = null;
  public learningPlan = null;
  public contents = [];
  public firebaseLearningPlanContentData: any;
  public currentUser: UserInfo;
  public canListenFirebase = false;
  public isLearningPlanContentLoading = true;
  public existingUsersList = [];
  public isAnyoneContentApproved = false;
  public isLearningPlanGenerationFailed = false;
  public totalEstimatedDuration: number = 0;
  public formattedDuration: string = '';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.activatedRoute.params.subscribe((params) => {
        this.learningPlanId = params['id'];
        this.onGetLearningPlanDetails(true);
      });
      this.canListenFirebase = JSON.parse(
        localStorage.getItem('canListenFirebase')
      );
    }
  }

  handleDelete(event, item: any) {
    event.stopPropagation();
    let payload = {
      learningPlanId: this.learningPlanId,
      contentId: item.id,
      isApproved: false,
    };
    this.learningPlanSVC.onApproveRejectLearningPlanContent(payload).subscribe({
      next: (res) => {
        this.contents = [];
        this.onGetLearningPlanDetails(true);
      },
    });
  }

  onGetLearningPlanDetails(isLoaderEnabled: boolean) {
    if (isLoaderEnabled) {
      this.isLearningPlanContentLoading = true;
    }
    this.learningPlanSVC
      .onGetLearningPlanDetails(this.learningPlanId)
      .subscribe({
        next: (res) => {
          this.learningPlan = res['payload']['learningPlan'];
          this.contents = res['payload']['contents'];

          this.totalEstimatedDuration = this.contents.reduce(
            (total, content) => {
              if (content.estimatedReadMinute) {
                return total + content.estimatedReadMinute;
              }
              return total;
            },
            0
          );

          this.formattedDuration = this.formatDuration(
            this.totalEstimatedDuration
          );
          if (this.canListenFirebase) {
            this.onGetStatusofLearningPlanContentStatus();
          }
          this.isAnyoneContentApproved = this.contents.some(
            (item) => item.isApproved
          );
          this.isLearningPlanContentLoading = false;
          this.onGetExistingAudienceOfLearningPlan();
        },
        error: () => (this.isLearningPlanContentLoading = false),
      });
  }

  onGetStatusofLearningPlanContentStatus() {
    this.firebaseSVC.data$.subscribe((updatedData) => {
      this.firebaseLearningPlanContentData = updatedData;
      if (
        this.firebaseLearningPlanContentData &&
        this.firebaseLearningPlanContentData.value
      ) {
        if (
          this.firebaseLearningPlanContentData.value.event_type ===
          'learningplan_content_populated'
        ) {
          localStorage.removeItem('canListenFirebase');
          this.canListenFirebase = false;
          this.onGetLearningPlanDetails(true);
        }
        if (
          this.firebaseLearningPlanContentData.value.event_type ===
          'learningplan_failed'
        ) {
          localStorage.removeItem('canListenFirebase');
          this.canListenFirebase = false;
          this.isLearningPlanGenerationFailed = true;
        }
      }
    });
    this.firebaseSVC.subscribeToData(
      `users/${this.currentUser.payload.user.id}/learningplans/${this.learningPlan['id']}`
    );
  }

  onOpenManageAudienceDialog(isPublishFlowEnabled: boolean) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'manage-audience-dialog';
    dialogConfig.data = {
      learningPlanId: this.learningPlanId,
      isPublishFlow: isPublishFlowEnabled,
      existingUsersList: this.existingUsersList,
      kind: this.learningPlan.kind,
    };
    const dialogRef = this.dialog.open(
      ManageaudiencedialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload) {
        this.onGetLearningPlanDetails(true);
      }
    });
  }

  onGetExistingAudienceOfLearningPlan() {
    this.learningPlanSVC
      .onGetExistingAudienceOfLearningPlan(this.learningPlanId)
      .subscribe({
        next: (res) => {
          this.existingUsersList = res['payload']['users'];
        },
      });
  }

  onApprovePersonalLearningPlan() {
    this.isLearningPlanContentLoading = true;
    this.learningPlanSVC
      .onApprovePersonalLearningPlan({
        learningPlanId: this.learningPlanId,
      })
      .subscribe({
        next: (res) => {
          this.isLearningPlanContentLoading = false;
          this.onGetLearningPlanDetails(true);
        },
        error: () => (this.isLearningPlanContentLoading = false),
      });
  }

  private formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
      return `${hours} hr`;
    }

    if (remainingMinutes === 1) {
      return `${hours} hr ${remainingMinutes} min`;
    }

    return `${hours} hr ${remainingMinutes} mins`;
  }

  ngOnDestroy(): void {
    this.firebaseSVC.unsubscribeFromData(
      `users/${this.currentUser.payload.user.id}/learningplans/${this.learningPlan['id']}`
    );
  }
}
