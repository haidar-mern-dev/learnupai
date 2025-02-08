import { isPlatformBrowser, Location, NgClass } from '@angular/common';
import {
  Component,
  HostListener,
  inject,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { UserInfo } from '../../models/userinfo';
import { UsertokenService } from '../../http/usertoken.service';
import { DevicetypesService } from '../../device-types.service';
import { UtilityService } from '../../non-http/utility.service';
@Component({
  selector: 'app-llheader',
  imports: [RouterLink, MatMenuModule, RouterLinkActive, NgClass],
  templateUrl: './llheader.component.html',
  styleUrl: './llheader.component.scss',
})
export class LlheaderComponent implements OnInit {
  private deviceTypeSVC = inject(DevicetypesService);
  public location = inject(Location);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);
  public utilitySVC = inject(UtilityService);
  private router = inject(Router);

  public deviceType = '';
  public currentUser: UserInfo;
  public isBrowser = false;
  public userRole: string;
  public isScrolled = false;

  @HostListener('window:scroll', [])
  onScroll(): void {
    this.isScrolled = window.scrollY > 50; // Change background when scrolled more than 50px
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isBrowser = true;
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.deviceType = this.deviceTypeSVC.getDeviceType();
    }
    this.userRole = 'EMP';
  }
  onScrollToFeature(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
  }

  onLogout() {
    this.userTokenSVC.currentUserSubject.next(null);
    sessionStorage.clear();
    localStorage.clear();
    window.location.href = '';
  }
  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }
  redirectTo(path) {
    this.router.navigate([path]);
  }
}
