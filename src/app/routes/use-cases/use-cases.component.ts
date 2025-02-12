import { Component, inject, OnInit } from '@angular/core';
import { FaqComponent } from '../../shared/components/faq/faq.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { PricingPlanComponent } from '../../shared/components/pricing-plan/pricing-plan.component';
import { MoreFeaturesComponent } from '../../shared/components/more-features/more-features.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { DevicetypesService } from '../../shared/device-types.service';
import { ContentService } from '../../shared/http/content.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-use-cases',
  imports: [
      FaqComponent,
      FooterComponent,
      PricingPlanComponent,
      MoreFeaturesComponent,
      MatExpansionModule,],
  templateUrl: './use-cases.component.html',
  styleUrl: './use-cases.component.scss'
})
export class UseCasesComponent implements OnInit {

  public deviceType = '';
  private deviceTypeSVC = inject(DevicetypesService);
  private contentSVC = inject(ContentService);
  private activatedRoute = inject(ActivatedRoute);
  private useCaseId:any='';
  public useCaseInfo: any={};

  ngOnInit(): void {
    this.deviceType = this.deviceTypeSVC.getDeviceType();
    this.useCaseId = this.activatedRoute.snapshot.paramMap.get('id');
    this.contentSVC.getUseCaseDataById().subscribe((data:any) => {
      this.useCaseInfo =data.find((useCase) => useCase.id===this.useCaseId)
      document.getElementById('hero-section').scrollIntoView({ behavior: 'smooth' });
    })
  }

  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }

}
