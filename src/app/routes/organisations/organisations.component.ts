import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { OrganisationsService } from '../../shared/http/organisations.service';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-organisations',
  imports: [],
  templateUrl: './organisations.component.html',
  styleUrl: './organisations.component.scss',
})
export class OrganisationsComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private organisationSVC = inject(OrganisationsService);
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
}
