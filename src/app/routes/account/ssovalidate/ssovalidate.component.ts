import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountService } from '../../../shared/http/account.service';
import { isPlatformBrowser } from '@angular/common';
import { UsertokenService } from '../../../shared/http/usertoken.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../../../shared/components/toastr/commonsnackbar/commonsnackbar.component';

@Component({
  selector: 'app-ssovalidate',
  imports: [],
  templateUrl: './ssovalidate.component.html',
  styleUrl: './ssovalidate.component.scss',
})
export class SsovalidateComponent implements OnInit {
  private activatedRoute = inject(ActivatedRoute);
  private accountSVC = inject(AccountService);
  private userTokenSVC = inject(UsertokenService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);
  public isLoginProgress = false;
  public postSSOPayload = {
    sessionId: null,
  };
  private platformId = inject(PLATFORM_ID);
  public apiTriggered = false;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.activatedRoute.queryParams.subscribe((params: any) => {
        this.postSSOPayload = { sessionId: params.session };
        this.validateSSO();
      });
    }
  }

  private validateSSO(): void {
    this.apiTriggered = true;
    this.accountSVC.onValidateSSO(this.postSSOPayload).subscribe({
      next: (data: any) => {
        localStorage.setItem('userInfo', JSON.stringify(data));
        this.userTokenSVC.currentUserSubject.next(data);
        this.onGetMyInfo();
        this.isLoginProgress = false;
      },
      error: (error) => {
        this.isLoginProgress = false;
        this.snackBar.openFromComponent(CommonsnackbarComponent, {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          data: {
            message: error.error.message,
            type: 'error',
          },
          panelClass: 'll-snackbar',
        });
      },
    });
  }

  onGetMyInfo() {
    this.accountSVC.onGetMyInfo().subscribe({
      next: (data) => {
        localStorage.setItem(
          'organisationDetails',
          JSON.stringify(data['payload']['organization'])
        );
        switch (data['payload']['role']) {
          case 'EMPLOYEE':
            this.router.navigate(['inbox']);
            break;
          case 'MANAGER':
            this.router.navigate(['learning-plans/list']);
            break;
          default:
            break;
        }
      },
    });
  }
}
