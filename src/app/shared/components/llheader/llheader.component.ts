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
  column1 = [
    // Header 1
    {
      header: 'TECH & SOFTWARE',
      entries: [
        ['Tech Upskilling for Engineers', 'techupskilling'],
        ['AI & Machine Learning', 'aimltraining'],
        ['Cybersecurity', 'cybersecuritytraining'],
        ['Cloud Computing', 'cloudtraining'],
        ['DevOps & DevSecOps', 'devopstraining'],
        ['Front-End Frameworks', 'frontendupskilling'],
        ['Blockchain & Cryptocurrency', 'blockchaintraining'],
        ['IoT', 'iottraining'],
        ['Data Science & Analytics', 'datasciencetraining'],
        ['Engineering & R&D for Tech', 'rndtraining'],
        ['DevOps for Emerging Technologies', 'emergingdevops'],
      ],
    },
  ];

  column2 = [
    // Header 2
    {
      header: 'BUSINESS & SALES',
      entries: [
        ['Sales Enablement', 'salestraining'],
        ['Marketing & Growth', 'marketingtraining'],
        ['Product Sales for Tech', 'techproductsales'],
        ['Cyber Sales', 'cybersalestraining'],
      ],
    },
    // Header 3
    {
      header: 'INDUSTRY-SPECIFIC',
      entries: [
        ['Call Center & BPO', 'callcentertraining'],
        ['Hospitality & Food Service', 'hospitalitytraining'],
        ['Government & Public Sector', 'governmenttraining'],
        ['Education & Online Learning', 'educationtraining'],
        ['Construction & Trades', 'constructiontraining'],
        ['Sustainability & Green Tech', 'sustainabilitytraining'],
      ],
    },
  ];
  column3 = [
    // Header 4
    {
      header: 'LEADERSHIP & COMPLIANCE',
      entries: [
        ['HR Onboarding & Compliance', 'hrtraining'],
        ['Project & Product Management', 'pmtraining'],
        ['Legal & Regulatory', 'legaltraining'],
        ['Finance & Banking', 'financeupskilling'],
      ],
    },
    // Header 5
    {
      header: 'CUSTOMER & RETAIL',
      entries: [
        ['Customer Education', 'customersuccess'],
        ['Retail & E-commerce', 'retailtraining'],
      ],
    },
    // Header 6
    // {
    //   header: 'SPECIALIZED FIELDS',
    //   entries: [['Gaming & Esports', 'gamingtraining']],
    // },
  ];
  padColumn(column: any[]): any[] {
    const paddedColumn = [];
    let totalEntries = 0;

    for (const section of column) {
      paddedColumn.push(section);
      totalEntries += 1;
      for (const entry of section.entries) {
        paddedColumn.push(entry);
        totalEntries += 1;
      }
    }

    while (totalEntries < 12) {
      paddedColumn.push(['', '']);
      totalEntries += 1;
    }

    return paddedColumn;
  }
  paddedColumn1 = this.padColumn(this.column1);
  paddedColumn2 = this.padColumn(this.column2);
  paddedColumn3 = this.padColumn(this.column3);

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
    if (this.location.path() == '/know-all') {
      this.router.navigate(['/']);
    }
    setTimeout(() => {
      document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  onLogout() {
    this.userTokenSVC.currentUserSubject.next(null);
    sessionStorage.clear();
    localStorage.clear();
    window.location.href = '/signin';
  }
  redirectToDemo(): void {
    window.open('https://calendly.com/learnupai/intro', '_blank');
  }
  redirectTo(path) {
    this.router.navigate([path]);
    if (path == '/') {
      setTimeout(() => {
        this.onScrollToFeature('aiUpskilling');
      }, 100);
    }
  }
  navigateTo(url: string) {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([`/use-case/${url}`]);
    });
  }
  scrollToTop() {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  }
}
