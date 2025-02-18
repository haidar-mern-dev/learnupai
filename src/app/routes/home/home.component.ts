import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { FaqComponent } from '../../shared/components/faq/faq.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { PricingPlanComponent } from '../../shared/components/pricing-plan/pricing-plan.component';
import { MoreFeaturesComponent } from '../../shared/components/more-features/more-features.component';
import { DevicetypesService } from '../../shared/device-types.service';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-home',
  imports: [
    FaqComponent,
    FooterComponent,
    PricingPlanComponent,
    MoreFeaturesComponent,
    MatExpansionModule,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private deviceTypeSVC = inject(DevicetypesService);

  public deviceType = '';

  ngOnInit(): void {
    this.deviceType = this.deviceTypeSVC.getDeviceType();
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  }

  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }
}
