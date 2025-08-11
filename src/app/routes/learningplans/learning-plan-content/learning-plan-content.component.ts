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
import { AddsectiondialogComponent } from '../../../shared/components/matdialogs/addsectiondialog/addsectiondialog.component';
import { DripscheduledialogComponent } from '../../../shared/components/matdialogs/dripscheduledialog/dripscheduledialog.component';
import { AutogeneratecontentdialogComponent } from '../../../shared/components/matdialogs/autogeneratecontentdialog/autogeneratecontentdialog.component';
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
  public selectedContent: any[] = [];
  public resetCounter = 0;
  public isBulkActionInProgress = false;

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
      contentId: [item.id],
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
          this.learningPlan = {};
          for (let key in res['payload']) {
            if (key !== 'contents') {
              this.learningPlan[key] = res['payload'][key];
            }
          }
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
        html: `
          <div class="custom-delete-dialog">
            <div class="dialog-header">
              <h2 class="dialog-title">Delete Learning Plan</h2>
              <button type="button" class="close-btn" id="swal-close-btn">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13 1L1 13M1 1L13 13" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
            <div class="dialog-content">
              <p class="confirmation-text">Are u sure u want to delete this<br>Learning Plan?</p>
            </div>
          </div>
        `,
        showConfirmButton: true,
        showCancelButton: false,
        confirmButtonText: 'Delete Learning Plan',
        buttonsStyling: false,
        customClass: {
          popup: 'custom-swal-popup',
          confirmButton: 'learn-theme-btn warning custom-delete-button',
          htmlContainer: 'custom-swal-html',
        },
        allowOutsideClick: true,
        allowEscapeKey: true,
        width: '400px',
        padding: '0',
        background: '#ffffff',
        backdrop: 'rgba(0,0,0,0.4)',
        didOpen: () => {
          // Add event listener for the close button after the modal opens
          const closeBtn = document.getElementById('swal-close-btn');
          if (closeBtn) {
            closeBtn.addEventListener('click', () => {
              Swal.close();
            });
          }
        },
      });

      if (result.isConfirmed) {
        // Show loading state
        Swal.fire({
          html: `
            <div class="custom-loading-dialog">
              <div class="loading-content">
                <div class="spinner"></div>
                <h3>Deleting Learning Plan...</h3>
                <p>Please wait while we delete the learning plan.</p>
              </div>
            </div>
          `,
          showConfirmButton: false,
          allowOutsideClick: false,
          allowEscapeKey: false,
          customClass: {
            popup: 'custom-loading-popup',
            htmlContainer: 'custom-loading-html',
          },
          width: '350px',
          padding: '30px',
          background: '#ffffff',
        });

        // Call the delete API using firstValueFrom
        await firstValueFrom(
          this.learningPlanSVC.onRemoveLearningPlan(this.learningPlanId)
        );

        // Show success message
        await Swal.fire({
          html: `
            <div class="custom-success-dialog">
              <div class="success-content">
                <div class="success-icon">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="24" cy="24" r="24" fill="#10B981"/>
                    <path d="M16 24L22 30L32 18" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
                <h3>Deleted!</h3>
                <p>Learning Plan has been successfully deleted.</p>
              </div>
            </div>
          `,
          showConfirmButton: true,
          confirmButtonText: 'OK',
          buttonsStyling: false,
          customClass: {
            popup: 'custom-success-popup',
            confirmButton: 'custom-success-button',
            htmlContainer: 'custom-success-html',
          },
          width: '350px',
          padding: '30px',
          background: '#ffffff',
        });
        this.location.back();
      }
    } catch (error) {
      // Handle error
      await Swal.fire({
        html: `
          <div class="custom-error-dialog">
            <div class="error-content">
              <div class="error-icon">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="24" cy="24" r="24" fill="#EF4444"/>
                  <path d="M16 16L32 32M16 32L32 16" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h3>Error!</h3>
              <p>Failed to delete Learning Plan. Please try again.</p>
            </div>
          </div>
        `,
        showConfirmButton: true,
        confirmButtonText: 'OK',
        buttonsStyling: false,
        customClass: {
          popup: 'custom-error-popup',
          confirmButton: 'custom-error-button',
          htmlContainer: 'custom-error-html',
        },
        width: '350px',
        padding: '30px',
        background: '#ffffff',
      });
    }
  }

  onOpenDuplicateLPDialog(isFromBulkAction: boolean) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'duplicate-lp-dialog';
    dialogConfig.data = {
      learningPlanId: this.learningPlanId,
      ...(isFromBulkAction && {
        contentIds: this.selectedContent.map((item) => item.id),
      }),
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

  onOpenDripScheduleDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'drip-schedule-dialog-overlay';
    dialogConfig.autoFocus = false;
    dialogConfig.data = {
      learningPlanId: this.learningPlanId,
      contents: this.contents,
    };
    const dialogRef = this.dialog.open(
      DripscheduledialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log('Drip Schedule Dialog Result:', result);
        // TODO: Handle the drip schedule result
        // You can implement the logic to save the schedule here
      }
    });
  }

  onOpenAutoGenerateContentDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'auto-generate-content-dialog-overlay';
    dialogConfig.autoFocus = false;

    // Filter contents to only include those where contentId is null
    const filteredContents = this.contents.filter(
      (content) => content.contentId === null
    );

    dialogConfig.data = {
      learningPlanId: this.learningPlanId,
      contents: filteredContents,
    };
    const dialogRef = this.dialog.open(
      AutogeneratecontentdialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((result) => {
      if (result && result.success) {
        console.log('Auto-generate Content completed:', result);

        // Show completion message
        if (result.successfulGenerations > 0) {
          this.showSnackbar(
            `Successfully generated ${result.successfulGenerations} of ${result.totalContents} content sections.`,
            'success'
          );
        }

        if (result.failedGenerations > 0) {
          this.showSnackbar(
            `${result.failedGenerations} content sections failed to generate.`,
            'error'
          );
        }

        // Refresh the learning plan content to show newly generated content
        this.onGetLearningPlanDetails(true);
      }
    });
  }

  onOpenAddSectionDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'add-section-dialog-overlay';
    dialogConfig.autoFocus = false;
    dialogConfig.data = {
      learningPlanId: this.learningPlanId,
    };
    const dialogRef = this.dialog.open(AddsectiondialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload) {
        console.log('Add Section Dialog Result:', payload);
        // Handle the dialog result based on the action
        if (payload.action === 'content-options') {
          // TODO: Handle content options action
          console.log('Content Options selected for section:', payload.title);
          console.log('Selected content method:', payload.method);
        } else if (payload.action === 'ai-generation') {
          // TODO: Handle AI generation action
          console.log('AI Generation selected for section:', payload.title);
          console.log('Content format:', payload.contentFormat);
          console.log('Target length:', payload.targetLength);
          if (payload.customTargetLength) {
            console.log(
              'Custom target length:',
              payload.customTargetLength,
              'minutes'
            );
          }
        } else if (payload.action === 'link-extraction') {
          // TODO: Handle link extraction action
          console.log('Link Extraction selected for section:', payload.title);
          console.log('Selected content method:', payload.method);
          console.log('Link URL:', payload.linkUrl);
        } else if (payload.action === 'document-upload') {
          // TODO: Handle document upload action
          console.log('Document Upload selected for section:', payload.title);
          console.log('Selected content method:', payload.method);
          console.log('Uploaded file:', payload.uploadedFile?.name);
          console.log('File size:', payload.uploadedFile?.size, 'bytes');
          console.log('File type:', payload.uploadedFile?.type);
        } else if (payload.action === 'blank-canvas') {
          // TODO: Handle blank canvas action
          console.log('Blank Canvas selected for section:', payload.title);
          console.log('Selected content method:', payload.method);
        } else if (payload.action === 'duplicate-content') {
          // TODO: Handle duplicate content action
          console.log('Duplicate Content selected for section:', payload.title);
          console.log('Selected learning plan:', payload.selectedLearningPlan);
          console.log('Selected content:', payload.selectedContent);
        } else if (payload.action === 'see-learning-plans') {
          // TODO: Handle see learning plans action
          console.log(
            'See Learning Plans selected for section:',
            payload.title
          );
        }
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

  onContentSelected(event: { content: any; selected: boolean }): void {
    if (event.selected) {
      this.selectedContent.push(event.content);
    } else {
      this.selectedContent = this.selectedContent.filter(
        (c) => c.id !== event.content.id
      );
    }
    console.log(this.selectedContent);
  }

  onCloseBulkActionControls() {
    this.resetCounter++;
    this.selectedContent = [];
  }

  onBulkApproveRejectLearningPlanContent(type: boolean) {
    this.isBulkActionInProgress = true;
    let payload = {
      learningPlanId: this.learningPlanId,
      contentIds: this.selectedContent.map((item) => item.id),
      isApproved: type,
    };
    this.learningPlanSVC.onApproveRejectLearningPlanContent(payload).subscribe({
      next: (res) => {
        this.onCloseBulkActionControls();
        this.onGetLearningPlanDetails(true);
        this.isBulkActionInProgress = false;
      },
      error: (err) => {
        this.isBulkActionInProgress = false;
      },
    });
  }

  hasApprovedContent() {
    return this.selectedContent.some((item) => item.isApproved === true);
  }

  onBulkDeleteLearningPlanContents() {
    this.isBulkActionInProgress = true;
    let payload = {
      learningPlanId: this.learningPlanId,
      contentIds: this.selectedContent.map((item) => item.id),
    };
    this.learningPlanSVC.onDeleteLearningPlanContents(payload).subscribe({
      next: (res) => {
        this.onCloseBulkActionControls();
        this.onGetLearningPlanDetails(true);
        this.isBulkActionInProgress = false;
      },
      error: (err) => {
        this.isBulkActionInProgress = false;
      },
    });
  }

  hasContentWithNullContentId(): boolean {
    return this.contents.some((content) => content.contentId === null);
  }

  ngOnDestroy(): void {
    this.firebaseSVC.unsubscribeFromData(
      `users/${this.currentUser.payload.user.id}/learningplans/${this.learningPlan['id']}`
    );
  }
}
