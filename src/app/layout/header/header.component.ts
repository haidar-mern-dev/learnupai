import { Component, OnInit, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TEAMS_NAV_SVG, USERS_NAV_SVG } from '../../shared/icons';
import { UsertokenService } from '../../shared/http/usertoken.service';
import { OrganisationsService } from '../../shared/http/organisations.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {
  teamsIcon: SafeHtml;
  usersIcon: SafeHtml;

  user: any = null;
  organization: any = null;
  memberCount: number = 0;

  private userTokenSVC = inject(UsertokenService);
  private organisationSVC = inject(OrganisationsService);

  constructor(private sanitizer: DomSanitizer) {
    this.teamsIcon = this.sanitizer.bypassSecurityTrustHtml(TEAMS_NAV_SVG);
    this.usersIcon = this.sanitizer.bypassSecurityTrustHtml(USERS_NAV_SVG);
  }

  ngOnInit() {
    this.userTokenSVC.currentUser.subscribe((userInfo: any) => {
      if (userInfo && userInfo.payload && userInfo.payload.user) {
        this.user = userInfo.payload.user;
        this.organization = this.user.organization;
        // Try to get org details from localStorage if available
        const orgDetails = localStorage.getItem('organisationDetails');
        if (orgDetails) {
          const org = JSON.parse(orgDetails);
          this.organization = { ...this.organization, ...org };
        }
        // Fetch member count
        if (this.organization && this.organization.id) {
          this.fetchMemberCount(this.organization.id);
        }
      }
    });
  }

  fetchMemberCount(orgId: string) {
    this.organisationSVC.onGetUserList({ organizationId: orgId, roles: [], searchKey: null, offset: 0, pageSize: 1000 })
      .subscribe({
        next: (data: any) => {
          if (data && data.payload && data.payload.rows) {
            this.memberCount = data.payload.rows.length;
          } else {
            this.memberCount = 0;
          }
        },
        error: () => {
          this.memberCount = 0;
        }
      });
  }
} 