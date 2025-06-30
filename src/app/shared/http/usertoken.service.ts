import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UserInfo } from '../models/userinfo';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class UsertokenService {
  public currentUserSubject: BehaviorSubject<UserInfo> = new BehaviorSubject<UserInfo>(null);
  public currentUser: Observable<UserInfo> = this.currentUserSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      this.currentUserSubject.next(userInfo);
    }
  }
}
