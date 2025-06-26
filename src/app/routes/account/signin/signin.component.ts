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
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../../../shared/components/toastr/commonsnackbar/commonsnackbar.component';

@Component({
  selector: 'app-signin',
  imports: [RouterLink, NgClass, ReactiveFormsModule, NgxSkeletonLoaderModule],
  templateUrl: './signin.component.html',
  styleUrl: './signin.component.scss',
})
export class SigninComponent {
  private accountSVC = inject(AccountService);
  private userTokenSVC = inject(UsertokenService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  public loginForm: FormGroup;
  public showPassword = false;
  public isLoginProgress = false;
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
    this.isLoginProgress = true;
    const email = this.loginForm?.get('email').value;
    this.loginForm
      ?.get('email')
      .setValue(email?.toLowerCase(), { emitEvent: false });
    this.accountSVC.onSignin(this.loginForm.value).subscribe({
      next: (data: any) => {
        localStorage.setItem('userInfo', JSON.stringify(data));
        this.userTokenSVC.currentUserSubject.next(data);
        const role = data['payload']['user']['role'];
        const organization = data['payload']['user']['organization'];
        localStorage.setItem('organisationDetails', JSON.stringify(organization));
        switch (role) {
          case 'SUPER_ADMIN':
            this.router.navigate(['manage-organisation/list']);
            break;
          case 'ACCOUNT_OWNER':
            this.router.navigate(['manage-organisation/teams']);
            break;
          case 'EMPLOYEE':
            this.router.navigate(['inbox']);
            break;
          case 'MANAGER':
            this.router.navigate(['learning-plans/list']);
            break;
          default:
            // Optionally handle unknown roles
            break;
        }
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
          case 'ACCOUNT_OWNER':
            this.router.navigate(['manage-organisation/teams']);
            break;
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
