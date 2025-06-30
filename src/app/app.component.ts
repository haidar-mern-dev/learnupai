import {
  Component,
  OnInit,
  inject,
  PLATFORM_ID,
  Inject,
  OnDestroy,
} from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import {
  CommonModule,
  isPlatformBrowser,
  Location,
  DOCUMENT,
} from '@angular/common';
import { LlheaderComponent } from './shared/components/llheader/llheader.component';
import { CommandsComponent } from './shared/components/commands/commands.component';
import { AibotComponent } from './shared/components/aibot/aibot.component';
import { UsertokenService } from './shared/http/usertoken.service';
import { UserInfo } from './shared/models/userinfo';
import { ROLES } from './shared/constants/roles';
import posthog from 'posthog-js';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LlheaderComponent, RouterOutlet, CommonModule, AibotComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {
  public location = inject(Location);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private document = inject(DOCUMENT);

  public currentUser: UserInfo | null = null;
  private sessionStart: number | null = null;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.sessionStart = Date.now();
      window.addEventListener('beforeunload', this.trackSessionEnd.bind(this));
      this.userTokenSVC.currentUser.subscribe((userInfo) => {
        this.currentUser = userInfo;
        this.updatePrimaryColor();
        // PostHog: Identify user and track login event
        if (userInfo && userInfo.payload && userInfo.payload.user) {
          const user = userInfo.payload.user;
          // Get org id and name from localStorage (organisationDetails)
          let orgId = undefined;
          let orgName = undefined;
          const orgDetails = JSON.parse(
            localStorage.getItem('organisationDetails')
          );
          if (orgDetails && orgDetails.id) {
            orgId = orgDetails.id;
            orgName = orgDetails.name;
          }
          posthog.identify(user.id, {
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            team_id: orgId,
            team_name:
              orgName ||
              (user.organization?.branding?.logo ? 'custom' : 'default'),
          });
          if (orgId) {
            posthog.group('team', orgId, {
              name:
                orgName ||
                (user.organization?.branding?.logo ? 'custom' : 'default'),
            });
          }
          posthog.capture('user_logged_in', {
            user_id: user.id,
            email: user.email,
            role: user.role,
            org_id: orgId,
            org_name: orgName,
            team_id: orgId,

          });
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.trackSessionEnd();
    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener(
        'beforeunload',
        this.trackSessionEnd.bind(this)
      );
    }
  }

  private trackSessionEnd() {
    if (this.currentUser && this.sessionStart) {
      const user = this.currentUser.payload.user;
      const orgDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
      const orgId = orgDetails && orgDetails.id ? orgDetails.id : undefined;
      const duration = (Date.now() - this.sessionStart) / 1000;
      posthog.capture('session_ended', {
        user_id: user.id,
        team_id: orgId,
        duration_seconds: duration,
      });
      this.sessionStart = null;
    }
  }

  private updatePrimaryColor(): void {
    if (isPlatformBrowser(this.platformId) && this.currentUser) {
      const userRole = this.currentUser.payload?.user?.role;
      const brandingColor =
        this.currentUser.payload?.user?.organization?.branding?.primaryColor;
      if (
        userRole &&
        userRole !== 'SUPER_ADMIN' &&
        brandingColor &&
        this.currentUser.payload.user.organization.isWhiteLabellingEnabled
      ) {
        this.document.documentElement.style.setProperty(
          '--primaryColor',
          brandingColor
        );
      } else {
        this.document.documentElement.style.removeProperty('--primaryColor');
      }
    } else if (isPlatformBrowser(this.platformId)) {
      this.document.documentElement.style.removeProperty('--primaryColor');
    }
  }
}
