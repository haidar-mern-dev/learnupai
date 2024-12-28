import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageteamdialogComponent } from '../../../shared/components/matdialogs/manageteamdialog/manageteamdialog.component';
import { isPlatformBrowser } from '@angular/common';
import { OrganisationsService } from '../../../shared/http/organisations.service';

@Component({
  selector: 'app-teamslist',
  imports: [],
  templateUrl: './teamslist.component.html',
  styleUrl: './teamslist.component.scss',
})
export class TeamslistComponent implements OnInit {
  public dialog = inject(MatDialog);
  private platformId = inject(PLATFORM_ID);
  private organisationSVC = inject(OrganisationsService);

  public teamListPayload = {
    organizationId: null,
    searchKey: null,
  };
  public organisationDetails = null;
  public teamList = [];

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
    this.organisationSVC.onGetTeamList(this.teamListPayload).subscribe({
      next: (data) => {
        this.teamList = [...data['payload']];
      },
    });
  }

  onEditTeam(team: object) {
    this.onOpenManageTeamDialog(team);
  }
}
