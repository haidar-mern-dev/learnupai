import { Component, OnInit, inject, PLATFORM_ID, Inject } from '@angular/core';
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

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    LlheaderComponent,
    RouterOutlet,
    CommonModule,
    CommandsComponent,
    AibotComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  public location = inject(Location);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private document = inject(DOCUMENT);

  public currentUser: UserInfo | null = null;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((userInfo) => {
        this.currentUser = userInfo;
        this.updatePrimaryColor();
      });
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
