import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { UsertokenService } from './usertoken.service';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AccountService {
  private httpClient = inject(HttpClient);
  private userTokenSVC = inject(UsertokenService);

  onSignin(payload: object) {
    return this.httpClient.post('login', payload);
  }

  onGetMyInfo() {
    return this.httpClient.get('api/me');
  }

  onGetUpdatedToken(payload: object) {
    return this.httpClient.post('refresh-token', payload).pipe(
      tap((res: any) => {
        localStorage.removeItem('userInfo');
        localStorage.setItem('userInfo', JSON.stringify(res));
        this.userTokenSVC.currentUserSubject.next(res);
      })
    );
  }

  onResetPassword(payload: object, token: string, from: string) {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    let url = 'api/user/onboard';
    if (from !== 'onboard') {
      url = 'api/user/reset-password';
    }
    return this.httpClient.patch(url, payload, { headers });
  }

  onRequestPasswordReset(payload: object) {
    return this.httpClient.post('/reset-password', payload);
  }

  onGetOrgHierarchy() {
    return this.httpClient.get('api/user/org-hierarchy');
  }

  onLoginViaSSO() {
    return this.httpClient.get('sso/login');
  }

  onValidateSSO(payload: object) {
    return this.httpClient.post('sso/validate', payload);
  }
}
