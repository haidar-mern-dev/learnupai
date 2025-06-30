import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { UserInfo } from '../models/userinfo';
// import { NgxUiLoaderService } from 'ngx-ui-loader';
// import { MatSnackBar } from '@angular/material/snack-bar';
import {
  Observable,
  Subject,
  catchError,
  switchMap,
  tap,
  throwError,
} from 'rxjs';
import { environment } from '../../../environments/environment';
// import { CommonsnackbarComponent } from '../components/toastr/commonsnackbar/commonsnackbar.component';
import { isPlatformBrowser } from '@angular/common';
import { UsertokenService } from './usertoken.service';
import { AccountService } from './account.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../components/toastr/commonsnackbar/commonsnackbar.component';
import { Router } from '@angular/router';
import * as Sentry from '@sentry/angular';

@Injectable()
export class AuthorisationInterceptor implements HttpInterceptor {
  public token = '';
  public currentUser: UserInfo;
  private router = inject(Router);

  constructor(
    private userTokenSVC: UsertokenService,
    // private ngxService: NgxUiLoaderService,
    private snackBar: MatSnackBar,
    private accountSVC: AccountService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
    }
  }

  private refreshSubject: Subject<any> = new Subject<any>();
  private ifTokenExpired() {
    this.refreshSubject.subscribe({
      complete: () => {
        this.refreshSubject = new Subject<any>();
      },
    });
    if (this.refreshSubject.observers.length === 1) {
      // Hit refresh-token API passing the refresh token stored into the request
      // to get new access token and refresh token pair
      this.accountSVC
        .onGetUpdatedToken({
          refreshToken: this.currentUser.payload.refreshToken,
        })
        .subscribe(this.refreshSubject);
    }
    return this.refreshSubject;
  }
  private checkTokenExpiryErr(error: HttpErrorResponse): boolean {
    return error.status === 401;
  }

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const apiReq = req.clone({
      url: `${!req.url.includes('useCase') ? environment.baseAPIUrl : ''}${
        req.url
      }`,
    });
    // this.ngxService.start();

    if (
      this.currentUser &&
      !req.url.includes('api/user/onboard') &&
      !req.url.includes('api/user/reset-password')
    ) {
      const cloned = req.clone({
        url: `${environment.baseAPIUrl}${req.url}`,
        headers: req.headers.set(
          'Authorization',
          'Bearer ' + this.currentUser.payload.accessToken
        ),
      });
      return next.handle(cloned).pipe(
        tap(
          (event) => {
            if (event instanceof HttpResponse) {
              // this.ngxService.stop();
            }
          },
          (error: HttpErrorResponse) => {
            // this.ngxService.stop();
            Sentry.captureException(error);
            throw error;
          }
        ),
        catchError((error: HttpErrorResponse) => {
          if (error instanceof HttpErrorResponse) {
            if (this.checkTokenExpiryErr(error)) {
              return this.ifTokenExpired().pipe(
                switchMap(() => {
                  // this.ngxService.stop();
                  return next.handle(this.updateHeader(req));
                })
              );
            }
          }
          if (error) {
            this.snackBar.openFromComponent(CommonsnackbarComponent, {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              data: {
                message: error.error.error
                  ? error.error.error
                  : 'Something went wrong, please contact customer support',
                type: 'error',
              },
              panelClass: 'll-snackbar',
            });
          }
          Sentry.captureException(error);
          return throwError(() => error);
        })
      );
    } else {
      return next.handle(apiReq).pipe(
        tap(
          (event) => {
            if (event instanceof HttpResponse) {
              // this.ngxService.stop();
            }
          },
          (error: HttpErrorResponse) => {
            // this.ngxService.stop();
            Sentry.captureException(error);
            throw error;
          }
        ),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            // Clear user info and session
            localStorage.removeItem('userInfo');
            sessionStorage.clear();
            this.userTokenSVC.currentUserSubject.next(null);
            this.snackBar.openFromComponent(CommonsnackbarComponent, {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              data: {
                message: 'Sign-in got expired, please sign-in again',
                type: 'error',
              },
              panelClass: 'll-snackbar',
            });
            this.router.navigate(['/signin']);
            Sentry.captureException(error);
            return throwError(() => error);
          }
          this.snackBar.openFromComponent(CommonsnackbarComponent, {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            data: {
              message: error?.error?.error
                ? error?.error?.error
                : 'Something went wrong, please try again after sometime',
              type: 'error',
            },
            panelClass: 'll-snackbar',
          });
          Sentry.captureException(error);
          return throwError(() => error);
        })
      );
    }
  }

  updateHeader(req): any {
    const authToken = this.currentUser.payload.accessToken;
    req = req.clone({
      url: `${environment.baseAPIUrl}${req.url}`,
      headers: req.headers.set('Authorization', `Bearer ${authToken}`),
    });
    return req;
  }
}
