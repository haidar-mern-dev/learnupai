import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageuserdialogComponent } from '../../../shared/components/matdialogs/manageuserdialog/manageuserdialog.component';

@Component({
  selector: 'app-userslist',
  imports: [],
  templateUrl: './userslist.component.html',
  styleUrl: './userslist.component.scss',
})
export class UserslistComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  public dialog = inject(MatDialog);

  public organisationDetails = null;
  public userListPayload = {
    organizationId: null,
    role: null,
    searchKey: null,
  };

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.organisationDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
      this.userListPayload.organizationId = this.organisationDetails.id;
    }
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
      }
    });
  }
}
