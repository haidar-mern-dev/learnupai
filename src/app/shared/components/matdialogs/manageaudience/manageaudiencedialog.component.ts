import { isPlatformBrowser, NgClass } from '@angular/common';
import {
  Component,
  ElementRef,
  inject,
  Inject,
  OnInit,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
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
import moment from 'moment';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-manageaudience',
  imports: [MatExpansionModule, NgxSkeletonLoaderModule, NgClass, FormsModule],
  templateUrl: './manageaudiencedialog.component.html',
  styleUrl: './manageaudiencedialog.component.scss',
})
export class ManageaudiencedialogComponent implements OnInit {
  @ViewChild('hiddenDateInput') hiddenDateInput!: ElementRef;
  public dialog = inject(MatDialog);
  private platformId = inject(PLATFORM_ID);
  private userTokenSVC = inject(UsertokenService);
  private learningPlanSVC = inject(LearningplanService);
  public isPublishFlow = false;

  public isTeamsUsersLoading = true;
  public currentUser: UserInfo;
  public getTeamMembersPayload = {
    organizationId: null,
    teamIds: [],
  };
  public learningPlanCandidates = [];
  public selectedUserIds: Set<any> = new Set();
  public selectedteamIds: Set<any> = new Set();
  public organisationDetails = null;
  public manageLPAudiencePayload = {
    learningPlanId: null,
    userIds: [],
    teamIds: [],
    dueDate: null,
  };
  public isPersonalPlan = false;
  public learningPlanKind = null;
  public minDueDate = '';
  displayValue: string = '';
  internalDate: string = '';
  selectedDate;

  constructor(
    private dialogRef: MatDialogRef<ManageaudiencedialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.learningPlanKind = ReceivedData['kind'];
    if (this.learningPlanKind !== 'IMMEDIATE' || !this.isPublishFlow) {
      delete this.manageLPAudiencePayload.dueDate;
    }
    this.minDueDate = moment().add('1', 'day').format('YYYY-MM-DD');
    this.manageLPAudiencePayload.learningPlanId =
      ReceivedData['learningPlanId'];
    this.isPublishFlow = ReceivedData['isPublishFlow'];
    if (ReceivedData['existingUsersList'] !== null) {
      ReceivedData['existingUsersList'].map((item) => {
        this.selectedUserIds.add(item);
      });
      this.selectedteamIds.forEach((teamId) => {
        this.manageLPAudiencePayload.teamIds.push(teamId);
      });
      this.selectedUserIds.forEach((userId) => {
        this.manageLPAudiencePayload.userIds.push(userId);
      });
    } else {
      this.learningPlanSVC
        .onGetExistingAudienceOfLearningPlan(
          this.manageLPAudiencePayload.learningPlanId
        )
        .subscribe({
          next: (res) => {
            res['payload']['users'].map((item) => {
              this.selectedUserIds.add(item);
            });
            res['payload']['teams'].map((item) => {
              this.selectedteamIds.add(item);
            });
            this.selectedteamIds.forEach((teamId) => {
              this.manageLPAudiencePayload.teamIds.push(teamId);
            });
            this.selectedUserIds.forEach((userId) => {
              this.manageLPAudiencePayload.userIds.push(userId);
            });
          },
        });
    }
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.organisationDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
        if (
          this.currentUser.payload.user.role === 'SUPER_ADMIN' ||
          this.currentUser.payload.user.role === 'ACCOUNT_OWNER' ||
          this.currentUser.payload.user.role === 'MANAGER'
        ) {
          this.getTeamMembersPayload.organizationId =
            this.organisationDetails.id;
        }
        this.onGetLearningPlanCandidates();
      });
    }
  }

  onCloseDialog(isRefresh: boolean) {
    this.dialogRef.close(isRefresh);
  }

  onEnablePersonalPlan() {
    this.isPersonalPlan = !this.isPersonalPlan;
    this.selectedUserIds.clear();
    this.selectedteamIds.clear();
    this.manageLPAudiencePayload.teamIds = [];
    this.manageLPAudiencePayload.userIds = [];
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

  toggleUserSelection(user: any, teamid: string): void {
    if (this.selectedUserIds.has(user.id)) {
      this.selectedUserIds.delete(user.id);
    } else {
      this.selectedUserIds.add(user.id);
    }
    if (!this.manageLPAudiencePayload.teamIds.includes(teamid)) {
      this.manageLPAudiencePayload.teamIds.push(teamid);
    }
    this.manageLPAudiencePayload.userIds = [...this.selectedUserIds];
  }

  isUserSelected(user: any): boolean {
    return this.selectedUserIds.has(user.id);
  }

  onAddRemoveAudience() {
    this.isTeamsUsersLoading = true;
    this.learningPlanSVC
      .onAddRemoveAudience(this.manageLPAudiencePayload)
      .subscribe({
        next: (res) => {
          this.isTeamsUsersLoading = false;
          this.onCloseDialog(true);
        },
      });
  }

  onManualInput(value: string) {
    // Remove non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, '');

    // Format with dashes
    let formattedValue = '';
    if (numericValue.length > 2) {
      formattedValue = `${numericValue.slice(0, 2)}-${numericValue.slice(
        2,
        4
      )}`;
    }
    if (numericValue.length > 4) {
      formattedValue = `${numericValue.slice(0, 2)}-${numericValue.slice(
        2,
        4
      )}-${numericValue.slice(4, 8)}`;
    }

    // Update display
    this.displayValue = formattedValue;

    // Validate and convert date
    if (formattedValue.length === 10) {
      const [month, day, year] = formattedValue.split('-');
      const parsedDate = new Date(`${year}-${month}-${day}`);

      if (!isNaN(parsedDate.getTime())) {
        // Valid date
        this.selectedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(
          2,
          '0'
        )}`;
      } else {
        // Invalid date
        this.selectedDate = '';
      }
    }
    this.manageLPAudiencePayload.dueDate = this.selectedDate;
  }

  onDatePickerChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const selectedDate = input.value;

    if (selectedDate) {
      // Convert YYYY-MM-DD to MM-DD-YYYY
      const [year, month, day] = selectedDate.split('-');

      // Update display value
      this.displayValue = `${month}-${day}-${year}`;

      // Keep internal date for form submissions
      this.selectedDate = selectedDate;
      this.manageLPAudiencePayload.dueDate = selectedDate;
    }
  }

  openDatePicker(datePicker: HTMLInputElement) {
    datePicker.showPicker();
  }

  onApproveLearningPlan() {
    this.isTeamsUsersLoading = true;
    if (this.isPersonalPlan) {
      this.learningPlanSVC
        .onApprovePersonalLearningPlan({
          learningPlanId: this.manageLPAudiencePayload.learningPlanId,
          dueDate: null,
        })
        .subscribe({
          next: (res) => {
            this.isTeamsUsersLoading = false;
            this.onCloseDialog(true);
          },
        });
    } else {
      this.learningPlanSVC
        .onApproveLearningPlan(this.manageLPAudiencePayload)
        .subscribe({
          next: (res) => {
            this.isTeamsUsersLoading = false;
            if (this.isPublishFlow) {
              if (this.learningPlanKind === 'IMMEDIATE') {
                delete this.manageLPAudiencePayload.dueDate;
              }
              this.onAddRemoveAudience();
            } else {
              this.onCloseDialog(true);
            }
          },
        });
    }
  }
}
