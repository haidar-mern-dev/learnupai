import { isPlatformBrowser } from '@angular/common';
import { HostListener, Inject, Injectable, PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DevicetypesService {
  private deviceType: string;

  constructor(@Inject(PLATFORM_ID) private platformID: Object) {
    if (isPlatformBrowser(this.platformID)) {
      this.checkDeviceType();
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event): void {
    this.checkDeviceType(); // Update device type on resize
  }

  private checkDeviceType(): void {
    const screenWidth = window.innerWidth;

    if (screenWidth < 767) {
      this.deviceType = 'mobile';
    } else if (screenWidth >= 768 && screenWidth <= 1300) {
      this.deviceType = 'tablet';
    } else {
      this.deviceType = 'desktop';
    }
  }

  getDeviceType(): string {
    return this.deviceType;
  }
}
