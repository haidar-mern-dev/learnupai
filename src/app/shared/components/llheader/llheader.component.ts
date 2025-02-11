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
  useCases = [
    ["Sales Training for Tech Companies"],
    ["Project Management & Agile Training"],
    ["Call Center & BPO Training"],
    ["Tech Upskilling for Software Engineers"],
    ["Product Management Training"],
    ["Hospitality & Food Service Training"],
    ["Customer Success Training"],
    ["Cloud Computing Training"],
    ["Government & Public Sector Training"],
    ["AI & Machine Learning Training"],
    ["DevOps Training"],
    ["Education & Online Learning for Educators"],
    ["Cybersecurity Training"],
    ["Front-End Framework Upskilling"],
    ["Construction & Trades Training"],
    ["Finance & Banking Upskilling"],
    ["DevSecOps Training"],
    ["Product Sales Training for Tech Tools"],
    ["Marketing & Growth Teams Training"],
    ["Blockchain & Cryptocurrency Training"],
    ["DevOps for Emerging Technologies Training"],
    ["Data Science & Analytics Training"],
    ["IoT Training"],
    ["Engineering & R&D Training for Tech Companies"],
    ["HR & Compliance Training"],
    ["Gaming & Esports Training"],
    ["Cyber Sales Training for Security Products"],
    ["Legal & Regulatory Training"],
    ["Retail & E-commerce Training"],
    ["Sustainability & Green Tech Training"]
  ];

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
  navigateTo(path) {
  }
}
