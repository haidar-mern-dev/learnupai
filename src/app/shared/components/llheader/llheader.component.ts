import { isPlatformBrowser, Location } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { UserInfo } from '../../models/userinfo';
import { UsertokenService } from '../../http/usertoken.service';
@Component({
  selector: 'app-llheader',
  imports: [RouterLink, MatMenuModule, RouterLinkActive],
  templateUrl: './llheader.component.html',
  styleUrl: './llheader.component.scss',
})
export class LlheaderComponent implements OnInit {
  public location = inject(Location);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);

  public currentUser: UserInfo;
  public isBrowser = false;
  public userRole: string;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isBrowser = true;
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
    }
    this.userRole = 'EMP';
  }

  onLogout() {
    this.userTokenSVC.currentUserSubject.next(null);
    sessionStorage.clear();
    localStorage.clear();
    window.location.href = '/signin';
  }
  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }
}
