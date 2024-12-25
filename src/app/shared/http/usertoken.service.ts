import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UserInfo } from '../models/userinfo';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class UsertokenService {
  public currentUserSubject: BehaviorSubject<UserInfo>;
  public currentUser: Observable<UserInfo>;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      this.currentUserSubject = new BehaviorSubject<UserInfo>(
        JSON.parse(localStorage.getItem('userInfo'))
      );
    }
    if (isPlatformBrowser(this.platformId)) {
      this.currentUser = this.currentUserSubject.asObservable();
    }
  }
}
