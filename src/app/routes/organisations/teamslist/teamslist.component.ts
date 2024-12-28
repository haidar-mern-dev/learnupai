import { Component, inject } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageteamdialogComponent } from '../../../shared/components/matdialogs/manageteamdialog/manageteamdialog.component';

@Component({
  selector: 'app-teamslist',
  imports: [],
  templateUrl: './teamslist.component.html',
  styleUrl: './teamslist.component.scss',
})
export class TeamslistComponent {
  public dialog = inject(MatDialog);

  onOpenManageTeamDialog(data) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'manage-team-dialog';
    if (data !== null) {
      dialogConfig.data = data;
    }
    const dialogRef = this.dialog.open(ManageteamdialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((status) => {
      if (status) {
        // this.onResetFiltersAndPagination();
        // this.usersList = [];
        // this.onGetUsersList();
      }
    });
  }
}
