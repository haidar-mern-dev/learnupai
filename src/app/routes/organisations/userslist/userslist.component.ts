import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageuserdialogComponent } from '../../../shared/components/matdialogs/manageuserdialog/manageuserdialog.component';
import { ImportusersdialogComponent } from '../../../shared/components/matdialogs/importusersdialog/importusersdialog.component';
import { UtilityService } from '../../../shared/non-http/utility.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import Swal from 'sweetalert2';
import { firstValueFrom } from 'rxjs';
import { OrganisationsService } from '../../../shared/http/organisations.service';

@Component({
  selector: 'app-userslist',
  imports: [NgxSkeletonLoaderModule],
  templateUrl: './userslist.component.html',
  styleUrl: './userslist.component.scss',
})
export class UserslistComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  public dialog = inject(MatDialog);
  private organisationSVC = inject(OrganisationsService);
  public utilitySVC = inject(UtilityService);

  public organisationDetails = null;
  public userListPayload = {
    organizationId: null,
    roles: [],
    searchKey: null,
    offset: 0,
    pageSize: 100,
  };
  public usersList = [];
  public isUserListLoading = true;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.organisationDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
      this.userListPayload.organizationId = this.organisationDetails.id;
      this.onGetUsersList();
      this.utilitySVC.commandAction.subscribe((res) => {
        if (res === 'addp') {
          this.onOpenManageUserDialog(null);
          this.utilitySVC.commandAction.next(null);
        }
      });
    }
  }

  onResetFiltersAndPagination() {
    this.userListPayload.offset = 0;
    this.userListPayload.pageSize = 100;
    this.userListPayload.roles = [];
    this.userListPayload.searchKey = null;
  }

  onOpenManageUserDialog(data) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'manage-user-dialog';
    if (data !== null) {
      dialogConfig.data = data;
    }
    const dialogRef = this.dialog.open(ManageuserdialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((status) => {
      if (status) {
        this.onResetFiltersAndPagination();
        this.usersList = [];
        this.onGetUsersList();
      }
    });
  }

  onOpenImportUsersDialog() {
    this.dialog
      .open(ImportusersdialogComponent, {
        width: '600px',
        autoFocus: false,
        disableClose: false,
        data: {}, // pass any data if required
      })
      .afterClosed()
      .subscribe((refresh) => {
        if (refresh) {
          this.onResetFiltersAndPagination();
          this.usersList = [];
          this.onGetUsersList();
        }
      });
  }

  onGetUsersList() {
    this.isUserListLoading = true;
    this.organisationSVC.onGetUserList(this.userListPayload).subscribe({
      next: (data) => {
        this.usersList = [...data['payload']['rows']];
        this.isUserListLoading = false;
      },
      error: (error) => (this.isUserListLoading = false),
    });
  }

  onEditUser(user: object) {
    this.onOpenManageUserDialog(user);
  }

  async onDeleteUser(userId: string): Promise<void> {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This action cannot be undone. The user will be permanently deleted.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete user',
        cancelButtonText: 'Cancel',
        reverseButtons: true,
      });

      if (result.isConfirmed) {
        // Show loading state
        Swal.fire({
          title: 'Deleting user...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        // Call the delete user API using firstValueFrom
        await firstValueFrom(this.organisationSVC.onDeleteUser(userId));

        // Remove user from local array to update UI immediately
        this.usersList = this.usersList.filter((user) => user.id !== userId);

        // Show success message
        await Swal.fire({
          title: 'Deleted!',
          text: 'User has been successfully deleted.',
          icon: 'success',
          confirmButtonText: 'OK',
        });

        // Optionally refresh the entire list from server
        // this.onGetUserList();
      }
    } catch (error) {
      // Handle error
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to delete user. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
      console.error('Error deleting user:', error);
    }
  }
}
