import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';

@Component({
  selector: 'app-userslist',
  imports: [],
  templateUrl: './userslist.component.html',
  styleUrl: './userslist.component.scss',
})
export class UserslistComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);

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
}
