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

@Component({
  selector: 'app-manageaudience',
  imports: [MatExpansionModule],
  templateUrl: './manageaudiencedialog.component.html',
  styleUrl: './manageaudiencedialog.component.scss',
})
export class ManageaudiencedialogComponent implements OnInit {
  public dialog = inject(MatDialog);
  private platformId = inject(PLATFORM_ID);
  private userTokenSVC = inject(UsertokenService);

  public currentUser: UserInfo;
  public getTeamMembersPayload = {
    organizationId: null,
    teamIds: [],
  };
  public learningPlanCandidates = [];
  public selectedUserIds: Set<any> = new Set();
  public selectedteamIds: Set<any> = new Set();
  public isTeamsUsersLoading = true;

  constructor(
    private dialogRef: MatDialogRef<ManageaudiencedialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
    }
  }

  onCloseDialog(payload: object) {
    this.dialogRef.close(payload);
  }
}
