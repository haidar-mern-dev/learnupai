import { NgClass } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AccountService } from '../../../shared/http/account.service';
import { UsertokenService } from '../../../shared/http/usertoken.service';

@Component({
  selector: 'app-signin',
  imports: [RouterLink, NgClass, ReactiveFormsModule],
  templateUrl: './signin.component.html',
  styleUrl: './signin.component.scss',
})
export class SigninComponent {
  private accountSVC = inject(AccountService);
  private userTokenSVC = inject(UsertokenService);
  private router = inject(Router);

  public loginForm: FormGroup;
  public showPassword = false;
  constructor() {
    this.loginForm = new FormGroup({
      email: new FormControl(null, [
        Validators.required,
        Validators.email,
        Validators.pattern(
          /^[_a-zA-Z0-9-]+(\.[_a-zA-Z0-9]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*(\.[a-zA-Z]{2,4})$/
        ),
      ]),
      password: new FormControl(null, [
        Validators.required,
        Validators.minLength(5),
      ]),
    });
  }

  onSignin() {
    const email = this.loginForm?.get('email').value;
    this.loginForm
      ?.get('email')
      .setValue(email?.toLowerCase(), { emitEvent: false });
    this.accountSVC.onSignin(this.loginForm.value).subscribe({
      next: (data: any) => {
        localStorage.setItem('userInfo', JSON.stringify(data));
        this.userTokenSVC.currentUserSubject.next(data);
        this.onGetMyInfo();
        switch (data['payload']['user']['role']) {
          case 'SUPER_ADMIN':
            this.router.navigate(['manage-organisation/list']);
            break;
          case 'ACCOUNT_OWNER':
            this.router.navigate(['manage-organisation/dashboard']);
            break;
          default:
            break;
        }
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
      },
    });
  }
}
