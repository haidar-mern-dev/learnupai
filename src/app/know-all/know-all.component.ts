import { Component, inject, OnInit } from '@angular/core';
import { FaqComponent } from '../shared/components/faq/faq.component';
import { FooterComponent } from '../shared/components/footer/footer.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { DevicetypesService } from '../shared/device-types.service';
import { HowItWorksComponent } from '../shared/components/how-it-works/how-it-works.component';
@Component({
  selector: 'app-know-all',
  imports: [FooterComponent,MatExpansionModule,HowItWorksComponent],
  templateUrl: './know-all.component.html',
  styleUrl: './know-all.component.scss'
})
export class KnowAllComponent implements OnInit{
  public deviceType = '';
  private deviceTypeSVC = inject(DevicetypesService);

  ngOnInit(): void {
    this.deviceType = this.deviceTypeSVC.getDeviceType();
  }

  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }
}
