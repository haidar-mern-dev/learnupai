import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageteamdialogComponent } from '../../../shared/components/matdialogs/manageteamdialog/manageteamdialog.component';
import { isPlatformBrowser } from '@angular/common';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { firstValueFrom } from 'rxjs';
import { OrganisationsService } from '../../../shared/http/organisations.service';
import { OrgsidebarComponent } from '../common/orgsidebar/orgsidebar.component';

@Component({
  selector: 'app-teamslist',
  imports: [NgxSkeletonLoaderModule, OrgsidebarComponent, OrgsidebarComponent],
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
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (typeof result === 'object' && result.needsLearnerSelection) {
          // New team was created, now open learner selection dialog
          this.onOpenLearnerSelectionDialog(result);
        } else {
          // Team was updated or dialog was closed with success
          this.teamList = [];
          this.onGetTeamList();
        }
      }
    });
  }

  /**
   * Opens a dialog or interface for selecting learners for the newly created team
   * TODO: Implement learner selection dialog
   */
  private onOpenLearnerSelectionDialog(teamData: any) {
    // For now, just refresh the team list and show a success message
    // In the future, this could open another dialog for learner selection
    console.log('Team created successfully:', teamData);

    // Refresh the team list to show the new team
    this.teamList = [];
    this.onGetTeamList();

    // TODO: Open learner selection dialog here
    // This could be a new dialog component for adding learners to the team
    // Example: this.onOpenLearnerSelectionDialog(teamData.id);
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

  async onDeleteTeam(teamId: string): Promise<void> {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This action cannot be undone. The team will be permanently deleted.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete team',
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
        await firstValueFrom(this.organisationSVC.onDeleteTeam(teamId));

        // Remove team from local array to update UI immediately
        this.teamList = this.teamList.filter((team) => team.id !== teamId);

        // Show success message
        await Swal.fire({
          title: 'Deleted!',
          text: 'Team has been successfully deleted.',
          icon: 'success',
          confirmButtonText: 'OK',
        });

        // Optionally refresh the entire list from server
        // this.onGetTeamList();
      }
    } catch (error) {
      // Handle error
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to delete team. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
      console.error('Error deleting team:', error);
    }
  }
}
