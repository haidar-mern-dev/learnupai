import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { OrganisationsService } from '../../../shared/http/organisations.service';
import { ManageorganisationdialogComponent } from '../../../shared/components/matdialogs/manageorganisationdialog/manageorganisationdialog.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { UtilityService } from '../../../shared/non-http/utility.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-organisations',
  imports: [NgxSkeletonLoaderModule],
  templateUrl: './organisationslist.component.html',
  styleUrl: './organisationslist.component.scss',
})
export class OrganisationsListComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private organisationSVC = inject(OrganisationsService);
  public dialog = inject(MatDialog);
  public utilitySVC = inject(UtilityService);
  private router = inject(Router);

  public organisationPayload = {
    searchKey: null,
  };
  public organisationList = [];
  public isListLoading = true;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.onGetOrganisationList();
      localStorage.removeItem('organisationDetails');
      this.utilitySVC.organisationDetailsSubject.next(null);
    }
  }

  onGetOrganisationList() {
    this.isListLoading = true;
    this.organisationSVC
      .onGetOrganisationList(this.organisationPayload)
      .subscribe({
        next: (res) => {
          this.organisationList = [...res['payload']];
          this.isListLoading = false;
        },
        error: () => (this.isListLoading = false),
      });
  }

  onOpenManageOrgDialog(data) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'manage-org-dialog';
    if (data !== null) {
      dialogConfig.data = data;
    }
    const dialogRef = this.dialog.open(
      ManageorganisationdialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((status) => {
      if (status) {
        this.organisationList = [];
        this.onGetOrganisationList();
      }
    });
  }

  onEditOrg(org: object) {
    this.onOpenManageOrgDialog(org);
  }

  onNavigateToManageOrgTeam(org: object) {
    let orgDetails = {
      address: org['address'],
      id: org['id'],
      name: org['name'],
    };
    localStorage.setItem('organisationDetails', JSON.stringify(orgDetails));
    this.utilitySVC.organisationDetailsSubject.next(orgDetails);
    this.router.navigate(['/manage-organisation/users']);
  }
}
