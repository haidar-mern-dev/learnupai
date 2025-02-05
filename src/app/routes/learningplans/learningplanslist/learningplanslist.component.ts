import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LearningPlanCardComponent } from '../../../shared/components/learning-plan-card/learning-plan-card.component';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LearningplanService } from '../../../shared/http/learningplan.service';
import { AccountService } from '../../../shared/http/account.service';
import { UserInfo } from '../../../shared/models/userinfo';
import { UsertokenService } from '../../../shared/http/usertoken.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageaudienceComponent } from '../../../shared/components/matdialogs/manageaudience/manageaudience.component';

@Component({
  selector: 'app-learningplanslist',
  imports: [
    RouterLink,
    LearningPlanCardComponent,
    CommonModule,
    NgxSkeletonLoaderModule,
  ],
  templateUrl: './learningplanslist.component.html',
  styleUrl: './learningplanslist.component.scss',
})
export class LearningplanslistComponent implements OnInit {
  private learningSVC = inject(LearningplanService);
  private accountSVC = inject(AccountService);
  private platformId = inject(PLATFORM_ID);
  private userTokenSVC = inject(UsertokenService);
  public dialog = inject(MatDialog);
  public learningPlanCandidates = [];

  public learningplanslist: any = [];
  public activeTab: string = 'active';
  public filteredLearningPlans = [];
  public learningPlanListPayload = {
    status: ['APPROVED'],
    teamIds: [],
    userIds: [],
    searchKey: null,
  };
  public currentUser: UserInfo;
  public isLearningPlanListingLoading = true;
  public organisationDetails = null;
  public getTeamMembersPayload = {
    organizationId: null,
    teamIds: [],
  };
  public existingLPUserids = [];

  constructor(private router: Router) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
        this.organisationDetails = JSON.parse(
          localStorage.getItem('organisationDetails')
        );
        if (
          this.currentUser.payload.user.role === 'SUPER_ADMIN' ||
          this.currentUser.payload.user.role === 'ACCOUNT_OWNER' ||
          this.currentUser.payload.user.role === 'MANAGER'
        ) {
          this.getTeamMembersPayload.organizationId =
            this.organisationDetails.id;
          let selectedTeamId = localStorage.getItem(
            'selectedTeamIdForLPGenerationForAdmins'
          );
          if (this.currentUser.payload.user.role !== 'MANAGER') {
            this.getTeamMembersPayload.teamIds.push(selectedTeamId);
          }
        }
        if (this.currentUser.payload.user.role === 'SUPER_ADMIN') {
          this.onGetLearningPlans();
        } else {
          this.onGetOrgHierarchy();
        }
        if (this.currentUser.payload.user.role === 'EMPLOYEE') {
          this.learningPlanListPayload.userIds.push(
            this.currentUser.payload.user.id
          );
        }
      });
    }
  }

  onSwitchLPList(tab: string) {
    this.activeTab = tab;
    this.isLearningPlanListingLoading = true;
    switch (tab) {
      case 'active':
        this.learningPlanListPayload.status = [];
        this.learningPlanListPayload.status.push('APPROVED');
        break;
      case 'paused':
        this.learningPlanListPayload.status = [];
        this.learningPlanListPayload.status.push('PAUSED');
        break;
      case 'completed':
        this.learningPlanListPayload.status = [];
        this.learningPlanListPayload.status.push('COMPLETED');
        break;
      case 'draft':
        this.learningPlanListPayload.status = [];
        this.learningPlanListPayload.status.push('DRAFT', 'PENDING_APPROVAL');
        break;
      default:
        break;
    }
    this.filteredLearningPlans = [];
    this.onGetLearningPlans();
  }

  onGetOrgHierarchy() {
    this.accountSVC.onGetOrgHierarchy().subscribe({
      next: (res) => {
        this.learningPlanListPayload.teamIds = res['payload']['teams'].map(
          (id) => id._id
        );
        this.getTeamMembersPayload.teamIds =
          this.learningPlanListPayload.teamIds;
        this.onGetLearningPlans();
      },
    });
  }

  onGetLearningPlans() {
    this.isLearningPlanListingLoading = true;
    let payload = this.learningPlanListPayload;
    if (
      this.currentUser.payload.user.role === 'SUPER_ADMIN' ||
      this.currentUser.payload.user.role === 'ACCOUNT_OWNER'
    ) {
      payload['organizationId'] = this.organisationDetails.id;
    }
    this.learningSVC.onGetLearningPlans(payload).subscribe({
      next: (res) => {
        this.filteredLearningPlans = res['payload'];
        this.isLearningPlanListingLoading = false;
      },
      error: (error) => {
        this.isLearningPlanListingLoading = false;
      },
    });
  }

  onDeleteLearningPlan(event) {
    console.log(event);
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
    let payload = {
      candidates: this.learningPlanCandidates,
      teamId: [localStorage.getItem('selectedTeamIdForLPGenerationForAdmins')],
      learningPlanId,
    };
    if (this.currentUser.payload.user.role === 'MANAGER') {
      payload.teamId = this.getTeamMembersPayload.teamIds;
    }
    dialogConfig.data = payload;
    const dialogRef = this.dialog.open(ManageaudienceComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload !== null) {
        this.isLearningPlanListingLoading = true;
        this.onAddRemoveAudience(payload);
      }
    });
  }

  onGetExistingAudienceOfLearningPlan(learningplanid: string) {
    this.isLearningPlanListingLoading = true;
    this.learningSVC
      .onGetExistingAudienceOfLearningPlan(learningplanid)
      .subscribe({
        next: (res) => {
          this.existingLPUserids = [...res['payload']['users']];
          this.onGetLearningPlanCandidates(learningplanid);
        },
      });
  }

  onGetLearningPlanCandidates(learningPlanId: string) {
    this.learningSVC
      .onGetLearningPlanCandidates(this.getTeamMembersPayload)
      .subscribe({
        next: (res) => {
          this.learningPlanCandidates = res['payload'][0]['users'].map(
            (user) => ({
              ...user,
              isSelected: this.existingLPUserids.includes(user.id),
            })
          );
          this.isLearningPlanListingLoading = false;
          this.onOpenManageAudienceDialog(learningPlanId);
        },
      });
  }

  onAddRemoveAudience(payload: object) {
    this.learningSVC.onAddRemoveAudience(payload).subscribe({
      next: (res) => {
        this.isLearningPlanListingLoading = false;
        this.onGetLearningPlans();
      },
    });
  }
}
