import { isPlatformBrowser, Location } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { UserInfo } from '../../shared/models/userinfo';
import { UsertokenService } from '../../shared/http/usertoken.service';
import { UtilityService } from '../../shared/non-http/utility.service';

@Component({
  selector: 'app-organisations',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './organisations.component.html',
  styleUrl: './organisations.component.scss',
})
export class OrganisationsComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private userTokenSVC = inject(UsertokenService);
  public location = inject(Location);
  private utilitySVC = inject(UtilityService);

  public organisationDetails = null;
  public activeTab = 0;
  public currentUser: UserInfo;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.utilitySVC.organisationDetails.subscribe({
        next: (org) => {
          this.organisationDetails = org;
        },
      });
      this.organisationDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
    }
  }
}
