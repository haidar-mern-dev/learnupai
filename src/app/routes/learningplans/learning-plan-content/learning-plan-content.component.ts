import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { LearningPlanContentListCardComponent } from '../../../shared/components/learning-plan-content-list-card/learning-plan-content-list-card.component';
import { LearningplanService } from '../../../shared/http/learningplan.service';
import {
  DatePipe,
  isPlatformBrowser,
  Location,
  NgClass,
} from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FirebaseService } from '../../../shared/http/firebase.service';
import { UserInfo } from '../../../shared/models/userinfo';
import { UsertokenService } from '../../../shared/http/usertoken.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { UtilityService } from '../../../shared/non-http/utility.service';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageaudiencedialogComponent } from '../../../shared/components/matdialogs/manageaudience/manageaudiencedialog.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../../../shared/components/toastr/commonsnackbar/commonsnackbar.component';
import { AddcontenttolpdialogComponent } from '../../../shared/components/matdialogs/addcontenttolpdialog/addcontenttolpdialog.component';
import Swal from 'sweetalert2';
import { firstValueFrom } from 'rxjs';
import { DuplicatelpdialogComponent } from '../../../shared/components/matdialogs/duplicatelpdialog/duplicatelpdialog.component';
import posthog from 'posthog-js';
import { DragDropModule } from '@angular/cdk/drag-drop';
import {
  CdkDragDrop,
  CdkDropList,
  CdkDrag,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
@Component({
  selector: 'app-learning-plan-content',
  imports: [
    LearningPlanContentListCardComponent,
    NgxSkeletonLoaderModule,
    MatTooltipModule,
    DatePipe,
    MatMenuModule,
    RouterLink,
    NgClass,
    DragDropModule,
    CdkDropList,
    CdkDrag,
  ],
  templateUrl: './learning-plan-content.component.html',
  styleUrl: './learning-plan-content.component.scss',
})
export class LearningPlanContentComponent implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private learningPlanSVC = inject(LearningplanService);
  private activatedRoute = inject(ActivatedRoute);
  private firebaseSVC = inject(FirebaseService);
  private userTokenSVC = inject(UsertokenService);
  public utilitySVC = inject(UtilityService);
  public dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private location = inject(Location);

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
  public teamId = null;
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.activatedRoute.params.subscribe((params) => {
        this.learningPlanId = params['id'];
        this.teamId = params['teamId'];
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
          if (isPlatformBrowser(this.platformId) && this.currentUser) {
            const orgDetails = JSON.parse(
              localStorage.getItem('organisationDetails') || '{}'
            );
            posthog.capture('learning_plan_content_viewed', {
              user_id: this.currentUser?.payload?.user?.id,
              team_id: this.teamId,
              org_id: orgDetails?.id,
              org_name: orgDetails?.name,
              learning_plan_id: this.learningPlanId,
              learning_plan_title: this.learningPlan?.title,
              learning_plan_status: this.learningPlan?.status,
              content_count: this.contents?.length || 0,
              estimated_duration_minutes: this.totalEstimatedDuration,
              kind: this.learningPlan?.kind,
            });
          }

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
        if (
          this.firebaseLearningPlanContentData.value.event_type ===
          'learningplan_content_added'
        ) {
          this.contents.push({
            createdAt: null,
            domain: null,
            estimatedReadMinute:
              this.firebaseLearningPlanContentData.value.content
                .estimatedReadMinute,
            hasParsed: null,
            id: this.firebaseLearningPlanContentData.value.content.id,
            isApproved: null,
            kind: this.firebaseLearningPlanContentData.value.content.kind,
            learningPlanContentId: null,
            referenceId: null,
            sourceUrl: null,
            title: this.firebaseLearningPlanContentData.value.content.title,
          });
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

  onOpenAddContentToLPDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'add-content-to-lp-dialog';
    dialogConfig.data = {
      learningPlanId: this.learningPlanId,
    };
    const dialogRef = this.dialog.open(
      AddcontenttolpdialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload) {
        this.snackBar.openFromComponent(CommonsnackbarComponent, {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          data: {
            message: 'Content added successfully!',
            type: 'success',
          },
          panelClass: 'll-snackbar',
        });
        this.onGetLearningPlanDetails(true);
      }
    });
  }

  onToggleSummaryVisiblity() {
    let payload = {
      learningPlanId: this.learningPlanId,
      isSummaryEnabled: !this.learningPlan.isSummaryEnabled,
    };
    this.learningPlanSVC.onToggleSummaryVisiblity(payload).subscribe({
      next: (res) => {
        this.snackBar.openFromComponent(CommonsnackbarComponent, {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          data: {
            message: 'Learning Plan content summary visibly updated',
            type: 'success',
          },
          panelClass: 'll-snackbar',
        });
        this.onGetLearningPlanDetails(true);
      },
    });
  }

  async onDeleteLearningPlan(): Promise<void> {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This action cannot be undone. The Learning Plan will be permanently deleted.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete Learning Plan',
        cancelButtonText: 'Cancel',
        reverseButtons: true,
      });

      if (result.isConfirmed) {
        // Show loading state
        Swal.fire({
          title: 'Deleting team...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        // Call the delete team API using firstValueFrom
        await firstValueFrom(
          this.learningPlanSVC.onRemoveLearningPlan(this.learningPlanId)
        );

        // Show success message
        await Swal.fire({
          title: 'Deleted!',
          text: 'Learning Plan has been successfully deleted.',
          icon: 'success',
          confirmButtonText: 'OK',
        });
        this.location.back();
      }
    } catch (error) {
      // Handle error
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to delete Learning Plan. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
    }
  }

  onOpenDuplicateLPDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'duplicate-lp-dialog';
    dialogConfig.data = {
      learningPlanId: this.learningPlanId,
    };
    const dialogRef = this.dialog.open(
      DuplicatelpdialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload) {
        this.snackBar.openFromComponent(CommonsnackbarComponent, {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          data: {
            message: 'Duplicated learning plan created, please check draft',
            type: 'success',
          },
          panelClass: 'll-snackbar',
        });
        this.location.back();
      }
    });
  }

  onReorderLPContents(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.contents, event.previousIndex, event.currentIndex);
    let payload = {
      learningPlanId: this.learningPlanId,
      orderedContentIds: this.contents.map((item) => item.id),
    };
    this.learningPlanSVC.onReorderLPContents(payload).subscribe({
      next: (res) => {
        this.onGetLearningPlanDetails(true);
      },
    });
  }

  ngOnDestroy(): void {
    this.firebaseSVC.unsubscribeFromData(
      `users/${this.currentUser.payload.user.id}/learningplans/${this.learningPlan['id']}`
    );
  }
}
