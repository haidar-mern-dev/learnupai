import { isPlatformBrowser, NgClass } from '@angular/common';
import { Component, inject, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogConfig,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { UsertokenService } from '../../../http/usertoken.service';
import { UserInfo } from '../../../models/userinfo';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { LearningplanService } from '../../../http/learningplan.service';

@Component({
  selector: 'app-manageaudience',
  imports: [MatExpansionModule, NgxSkeletonLoaderModule],
  templateUrl: './manageaudiencedialog.component.html',
  styleUrl: './manageaudiencedialog.component.scss',
})
export class ManageaudiencedialogComponent implements OnInit {
  public dialog = inject(MatDialog);
  private platformId = inject(PLATFORM_ID);
  private userTokenSVC = inject(UsertokenService);
  private learningPlanSVC = inject(LearningplanService);

  public isTeamsUsersLoading = true;
  public currentUser: UserInfo;
  public getTeamMembersPayload = {
    organizationId: null,
    teamIds: [],
  };
  public learningPlanCandidates = [];
  public selectedUserIds: Set<any> = new Set();
  public selectedteamIds: Set<any> = new Set();
  public getLPCandidatesPayload = {
    organizationId: null,
    teamIds: [],
  };
  public organisationDetails = null;

  constructor(
    private dialogRef: MatDialogRef<ManageaudiencedialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.organisationDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
        if (
          this.currentUser.payload.user.role === 'SUPER_ADMIN' ||
          this.currentUser.payload.user.role === 'ACCOUNT_OWNER'
        ) {
          this.getTeamMembersPayload.organizationId =
            this.organisationDetails.id;
          this.getTeamMembersPayload.teamIds.push(
            localStorage.getItem('selectedTeamIdForLPGenerationForAdmins')
          );
        }
        this.onGetLearningPlanCandidates();
      });
    }
  }

  onCloseDialog(payload: object) {
    this.dialogRef.close(payload);
  }

  onGetLearningPlanCandidates() {
    this.learningPlanSVC
      .onGetLearningPlanCandidates(this.getTeamMembersPayload)
      .subscribe({
        next: (res) => {
          this.learningPlanCandidates = res['payload'];
          this.isTeamsUsersLoading = false;
        },
      });
  }
}
