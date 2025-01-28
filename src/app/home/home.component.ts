import { Component } from '@angular/core';
import { FaqComponent } from '../shared/components/faq/faq.component';
import { FooterComponent } from '../shared/components/footer/footer.component';
import { PricingPlanComponent } from '../shared/components/pricing-plan/pricing-plan.component';
import { MoreFeaturesComponent } from '../shared/components/more-features/more-features.component';
import { MatExpansionModule } from '@angular/material/expansion';


@Component({
  selector: 'app-home',
  imports: [FaqComponent,FooterComponent,PricingPlanComponent,MoreFeaturesComponent,MatExpansionModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }
}
