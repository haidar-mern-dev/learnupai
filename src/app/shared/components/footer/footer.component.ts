import { Component, inject, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [MatMenuModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent implements OnInit {
  public location = inject(Location);
  private router = inject(Router);
  isKnowAll:boolean = false;

  ngOnInit():void{
    this.isKnowAll = this.location.path().toLowerCase().includes('know-all');
  }
  redirectToDemo(): void {
    window.open('https://meetings.hubspot.com/edward-daniel', '_blank');
  }
  onScrollToFeature(sectionId) {
    if(this.location.path()=='/know-all') {
      this.router.navigate(['/'])
    }
    setTimeout(() => {
      document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }
  redirectTo(path) {
    this.router.navigate([path]);
    if(path=='/'){
      setTimeout(() => {
         this.onScrollToFeature('aiUpskilling')
      }, 100);
    }
  }
}
