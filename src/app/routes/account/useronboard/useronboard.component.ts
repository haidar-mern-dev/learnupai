import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ResetpasswordformComponent } from '../../../shared/components/resetpasswordform/resetpasswordform.component';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-useronboard',
  imports: [ResetpasswordformComponent],
  templateUrl: './useronboard.component.html',
  styleUrl: './useronboard.component.scss',
})
export class UseronboardComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.clear();
      localStorage.clear();
    }
  }
}
