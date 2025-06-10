import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageteamdialogComponent } from '../../../shared/components/matdialogs/manageteamdialog/manageteamdialog.component';
import { isPlatformBrowser } from '@angular/common';
import { OrganisationsService } from '../../../shared/http/organisations.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-teamslist',
  imports: [NgxSkeletonLoaderModule, RouterLink],
  templateUrl: './teamslist.component.html',
  styleUrl: './teamslist.component.scss',
})
export class TeamslistComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private organisationSVC = inject(OrganisationsService);

  public dialog = inject(MatDialog);
  public teamListPayload = {
    organizationId: null,
    searchKey: null,
  };
  public organisationDetails = null;
  public teamList = [];
  public isTeamListLoading = true;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.organisationDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
      this.teamListPayload.organizationId = this.organisationDetails.id;
      this.onGetTeamList();
    }
  }

  onOpenManageTeamDialog(data) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'manage-team-dialog';
    if (data !== null) {
      dialogConfig.data = data;
    }
    const dialogRef = this.dialog.open(ManageteamdialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((status) => {
      if (status) {
        this.teamList = [];
        this.onGetTeamList();
      }
    });
  }

  onGetTeamList() {
    this.isTeamListLoading = true;
    this.organisationSVC.onGetTeamList(this.teamListPayload).subscribe({
      next: (data) => {
        this.isTeamListLoading = false;
        this.teamList = [...data['payload']];
      },
      error: (error) => (this.isTeamListLoading = false),
    });
  }

  onEditTeam(team: object) {
    this.onOpenManageTeamDialog(team);
  }

  onDeleteTeam(teamId: string) {
    this.isTeamListLoading = true;
    this.organisationSVC.onDeleteTeam(teamId).subscribe({
      next: (res) => {
        this.teamList = [];
        this.onGetTeamList();
      },
      error: () => (this.isTeamListLoading = false),
    });
  }
}
