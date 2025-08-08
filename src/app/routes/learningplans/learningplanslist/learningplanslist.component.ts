import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LearningPlanCardComponent } from '../../../shared/components/learning-plan-card/learning-plan-card.component';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LearningplanService } from '../../../shared/http/learningplan.service';
import { AccountService } from '../../../shared/http/account.service';
import { UserInfo } from '../../../shared/models/userinfo';
import { UsertokenService } from '../../../shared/http/usertoken.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageaudiencedialogComponent } from '../../../shared/components/matdialogs/manageaudience/manageaudiencedialog.component';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { DuplicatelpdialogComponent } from '../../../shared/components/matdialogs/duplicatelpdialog/duplicatelpdialog.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../../../shared/components/toastr/commonsnackbar/commonsnackbar.component';
import { GeneratelpdialogComponent } from '../../../shared/components/matdialogs/generatelpdialog/generatelpdialog.component';

@Component({
  selector: 'app-learningplanslist',
  imports: [
    LearningPlanCardComponent,
    CommonModule,
    NgxSkeletonLoaderModule,
    MatSlideToggle,
    FormsModule,
  ],
  templateUrl: './learningplanslist.component.html',
  styleUrl: './learningplanslist.component.scss',
})
export class LearningplanslistComponent implements OnInit, OnDestroy {
  private learningSVC = inject(LearningplanService);
  private platformId = inject(PLATFORM_ID);
  private userTokenSVC = inject(UsertokenService);
  public dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  public learningPlanCandidates = [];
  public activeTab: string = 'active';
  public filteredLearningPlans = [];
  public learningPlanListPayload = {
    status: ['PUBLISHED'],
    searchKey: null,
    organizationId: null,
  };
  public currentUser: UserInfo;
  public isLearningPlanListingLoading = true;
  public organisationDetails = null;
  public isPersonalPlan = false;
  public isNoLearningPlanAvailable = true;

  constructor(private router: Router) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
        this.organisationDetails = JSON.parse(
          localStorage.getItem('organisationDetails')
        );
        // this.onCheckIfAnyLPExist();
        this.onGetLearningPlans();
      });
    }
  }

  onSwitchLPList(tab: string) {
    this.activeTab = tab;
    this.isLearningPlanListingLoading = true;
    switch (tab) {
      case 'active':
        this.learningPlanListPayload.status = [];
        this.learningPlanListPayload.status.push('PUBLISHED');
        break;
        // case 'paused':
        //   this.learningPlanListPayload.status = [];
        //   this.learningPlanListPayload.status.push('PAUSED');
        break;
      // case 'completed':
      //   this.learningPlanListPayload.status = [];
      //   this.learningPlanListPayload.status.push('COMPLETED');
      //   break;
      case 'draft':
        this.learningPlanListPayload.status = [];
        this.learningPlanListPayload.status.push('DRAFT', 'PUBLISH_PENDING');
        break;
      default:
        break;
    }
    this.filteredLearningPlans = [];
    this.onGetLearningPlans();
  }

  onCheckIfAnyLPExist() {
    this.isLearningPlanListingLoading = true;
    this.learningSVC.onCheckIfAnyLPExist().subscribe({
      next: (res) => {
        console.log(res);
        if (res['payload'] === 0) {
          this.isNoLearningPlanAvailable = true;
          document
            .querySelector('.router-scroll-wrapper')
            .classList.add('p-r-0', 'p-l-0');
        } else {
          this.isNoLearningPlanAvailable = false;
          document
            .querySelector('.router-scroll-wrapper')
            .classList.remove('p-r-0', 'p-l-0');
          this.onGetLearningPlans();
        }
        this.isLearningPlanListingLoading = false;
      },
      error: (error) => {
        this.isLearningPlanListingLoading = false;
      },
    });
  }

  /**
   * Helper method to build query parameters from learningPlanListPayload
   * @param payload - The payload object containing status array and other parameters
   * @returns Constructed query string
   */
  private buildQueryParams(payload: any): string {
    const params = new URLSearchParams();

    // Add organizationId if present
    if (payload.organizationId) {
      params.append('organizationId', payload.organizationId);
    }

    // Add status parameters - multiple values for the same key
    if (payload.status && Array.isArray(payload.status)) {
      payload.status.forEach((status: string) => {
        params.append('status', status);
      });
    }

    // Add searchKey if present
    if (payload.searchKey) {
      params.append('searchKey', payload.searchKey);
    }

    // Return query string with '?' prefix if there are parameters
    return params.toString() ? `?${params.toString()}` : '';
  }

  onGetLearningPlans() {
    this.isLearningPlanListingLoading = true;
    let payload = { ...this.learningPlanListPayload };

    if (
      this.currentUser.payload.user.role === 'SUPER_ADMIN' ||
      this.currentUser.payload.user.role === 'ACCOUNT_OWNER' ||
      this.currentUser.payload.user.role === 'MANAGER'
    ) {
      payload['organizationId'] = this.organisationDetails.id;
    }

    if (!this.isPersonalPlan) {
      const queryStrings = this.buildQueryParams(payload);
      this.learningSVC.onGetLearningPlans(queryStrings).subscribe({
        next: (res) => {
          this.filteredLearningPlans = res['payload']['rows'];
          this.isLearningPlanListingLoading = false;
        },
        error: (error) => {
          this.isLearningPlanListingLoading = false;
        },
      });
    } else {
      delete payload['organizationId'];
      this.learningSVC.onGetPersonalLearningPlans(payload).subscribe({
        next: (res) => {
          this.filteredLearningPlans = res['payload']['rows'];
          this.isLearningPlanListingLoading = false;
        },
        error: (error) => {
          this.isLearningPlanListingLoading = false;
        },
      });
    }
  }

  onDeleteLearningPlan(event) {
    this.isLearningPlanListingLoading = true;
    this.learningSVC.onRemoveLearningPlan(event).subscribe({
      next: (res) => {
        this.onGetLearningPlans();
      },
    });
  }

  onPauseLearningPlan(event) {
    this.isLearningPlanListingLoading = true;
    let payload = {
      learningPlanId: event,
    };
    this.learningSVC.onPauseUnpause(payload, this.activeTab).subscribe({
      next: (res) => {
        this.onGetLearningPlans();
      },
      error: () => (this.isLearningPlanListingLoading = false),
    });
  }

  onOpenManageAudienceDialog(learningPlanId: string) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'manage-audience-dialog';
    dialogConfig.data = {
      learningPlanId: learningPlanId,
      isPublishFlow: false,
      existingUsersList: null,
    };
    const dialogRef = this.dialog.open(
      ManageaudiencedialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload) {
        this.isLearningPlanListingLoading = true;
        this.onGetLearningPlans();
      }
    });
  }

  onSwitchLearningPlanList(event) {
    this.isPersonalPlan = event.checked;
    this.filteredLearningPlans = [];
    this.activeTab = 'active';
    this.onGetLearningPlans();
  }

  onOpenDuplicateLPDialog(learningPlanId: string) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'duplicate-lp-dialog';
    dialogConfig.data = {
      learningPlanId: learningPlanId,
    };
    const dialogRef = this.dialog.open(
      DuplicatelpdialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload) {
        this.isLearningPlanListingLoading = true;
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
        this.onGetLearningPlans();
      }
    });
  }

  openNewLearningPlanDialog(): void {
    const dialogRef = this.dialog.open(GeneratelpdialogComponent, {
      width: '460px',
      panelClass: ['generate-lp-dialog-container', 'mat-dialog-no-padding'],
      maxHeight: '90vh',
      autoFocus: false,
      data: {
        organisationId: this.organisationDetails.id,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (result.option === 'manual') {
          // Handle manual content creation
        } else {
          switch (result.option) {
            case 'new':
              this.router.navigate(['/learning-plans/generate']);
              break;
            case 'existing':
              // Handle existing plan selection
              break;
            case 'library':
              // Handle content library selection
              break;
          }
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      document
        .querySelector('.router-scroll-wrapper')
        .classList.remove('p-r-0', 'p-l-0');
    }
  }
}
