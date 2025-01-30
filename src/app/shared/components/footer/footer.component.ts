import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {

  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }
  onScrollToFeature(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
  }
}
