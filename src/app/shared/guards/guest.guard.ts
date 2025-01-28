import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const guestGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  if (isPlatformBrowser(platformId)) {
    let userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (userInfo === null) {
      return true;
    } else {
      switch (userInfo['payload']['user']['role']) {
        case 'SUPER_ADMIN':
          router.navigate(['/manage-organisation/list']);
          return true;
        case 'EMPLOYEE':
        case 'MANAGER':
          router.navigate(['/inbox']);
          return true;
        case 'ACCOUNT_OWNER':
          router.navigate(['/manage-organisation/teams']);
          return true;
        default:
          return true;
      }
    }
  } else {
    return true;
  }
};
