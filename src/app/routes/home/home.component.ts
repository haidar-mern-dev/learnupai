import { Component, inject, OnInit } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { FaqComponent } from '../../shared/components/faq/faq.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { PricingPlanComponent } from '../../shared/components/pricing-plan/pricing-plan.component';
import { MoreFeaturesComponent } from '../../shared/components/more-features/more-features.component';
import { DevicetypesService } from '../../shared/device-types.service';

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
  public deviceType = '';
  private deviceTypeSVC = inject(DevicetypesService);

  ngOnInit(): void {
    this.deviceType = this.deviceTypeSVC.getDeviceType();
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }
}
