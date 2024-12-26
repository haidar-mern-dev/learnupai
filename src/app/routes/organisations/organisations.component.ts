import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { OrganisationsService } from '../../shared/http/organisations.service';
import { isPlatformBrowser } from '@angular/common';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ManageorganisationdialogComponent } from '../../shared/components/matdialogs/manageorganisationdialog/manageorganisationdialog.component';

@Component({
  selector: 'app-organisations',
  imports: [],
  templateUrl: './organisations.component.html',
  styleUrl: './organisations.component.scss',
})
export class OrganisationsComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private organisationSVC = inject(OrganisationsService);
  public dialog = inject(MatDialog);

  public organisationPayload = {
    searchKey: null,
  };
  public organisationList = [];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.onGetOrganisationList();
    }
  }

  onGetOrganisationList() {
    this.organisationSVC
      .onGetOrganisationList(this.organisationPayload)
      .subscribe({
        next: (res) => {
          this.organisationList = [...res['payload']];
        },
      });
  }

  onOpenManageOrgDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'manage-org-dialog';
    const dialogRef = this.dialog.open(
      ManageorganisationdialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((status) => {
      if (status !== null) {
        this.organisationList = [];
        this.onGetOrganisationList();
      }
    });
  }
}
