import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AccountService } from '../../../shared/http/account.service';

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

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      this.postSSOPayload = { ...params };
    });
    this.accountSVC.onValidateSSO(this.postSSOPayload).subscribe({
      next: (res) => {
        console.log(res);
      },
      error: (error) => {
        console.log(error);
      },
    });
  }
}
