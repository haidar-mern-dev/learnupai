import { isPlatformBrowser, NgClass } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';

@Component({
  selector: 'app-orgdashboard',
  imports: [],
  templateUrl: './orgdashboard.component.html',
  styleUrl: './orgdashboard.component.scss',
})
export class OrgdashboardComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);

  public organisationDetails = null;
  public activeTab = 0;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.organisationDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
    }
  }

  onSwitchTab(tabIndex: number) {
    this.activeTab = tabIndex;
  }
}
