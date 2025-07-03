import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AccountService } from '../../../shared/http/account.service';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-ssovalidate',
  imports: [],
  templateUrl: './ssovalidate.component.html',
  styleUrl: './ssovalidate.component.scss',
})
export class SsovalidateComponent implements OnInit {
  private activatedRoute = inject(ActivatedRoute);
  private accountSVC = inject(AccountService);
  public isLoginProgress = false;
  public postSSOPayload = {
    code: null,
    state: null,
  };
  private platformId = inject(PLATFORM_ID);
  public apiTriggered = false;
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.activatedRoute.queryParams.subscribe((params: any) => {
        this.postSSOPayload = { ...params };
        if (
          this.postSSOPayload.code !== null &&
          this.postSSOPayload.state !== null &&
          !this.apiTriggered
        ) {
          this.validateSSO();
        }
      });
    }
  }

  private validateSSO(): void {
    this.apiTriggered = true;
    this.accountSVC.onValidateSSO(this.postSSOPayload).subscribe({
      next: (res) => {
        console.log(res);
        this.isLoginProgress = false;
      },
      error: (error) => {
        console.log(error);
        this.isLoginProgress = false;
      },
    });
  }
}
