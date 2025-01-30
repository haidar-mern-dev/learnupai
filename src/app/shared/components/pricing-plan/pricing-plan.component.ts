import { Component } from '@angular/core';

@Component({
  selector: 'app-pricing-plan',
  imports: [],
  templateUrl: './pricing-plan.component.html',
  styleUrl: './pricing-plan.component.scss'
})
export class PricingPlanComponent {

  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }

}
