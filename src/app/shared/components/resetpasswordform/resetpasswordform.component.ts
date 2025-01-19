import { NgClass } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { AccountService } from '../../http/account.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../toastr/commonsnackbar/commonsnackbar.component';

@Component({
  selector: 'app-resetpasswordform',
  imports: [ReactiveFormsModule, NgClass, RouterLink, NgxSkeletonLoaderModule],
  templateUrl: './resetpasswordform.component.html',
  styleUrl: './resetpasswordform.component.scss',
})
export class ResetpasswordformComponent implements OnInit {
  private formBuilderSVC = inject(FormBuilder);
  private activatedRoute = inject(ActivatedRoute);
  private accountSVC = inject(AccountService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  public resetPasswordForm: FormGroup;
  public showPassword = false;
  public isLoginProgress = false;
  public receivedToken = null;
  @Input() initiatedFrom = 'onboard';

  ngOnInit(): void {
    this.resetPasswordForm = this.formBuilderSVC.group(
      {
        password: [null, Validators.required],
        confirm_password: [null, Validators.required],
      },
      { validator: this.passwordMatchValidator }
    );
    this.activatedRoute.queryParams.subscribe((queryParams) => {
      this.receivedToken = queryParams['t'];
    });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirm_password')?.value
      ? null
      : { passwordMismatch: true };
  }

  onResetPassword() {
    let payload = {
      password: this.resetPasswordForm.get('password').value,
    };
    this.accountSVC
      .onResetPassword(payload, this.receivedToken, this.initiatedFrom)
      .subscribe({
        next: (res) => {
          this.snackBar.openFromComponent(CommonsnackbarComponent, {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            data: {
              message: 'Password changed successfully, please signin with that',
              type: 'success',
            },
            panelClass: 'll-snackbar',
          });
          this.router.navigate(['/signin']);
        },
      });
  }
}
