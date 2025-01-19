import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  NgxSkeletonLoaderComponent,
  NgxSkeletonLoaderModule,
} from 'ngx-skeleton-loader';
import { AccountService } from '../../../shared/http/account.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../../../shared/components/toastr/commonsnackbar/commonsnackbar.component';

@Component({
  selector: 'app-requestpasswordreset',
  imports: [ReactiveFormsModule, RouterLink, NgxSkeletonLoaderModule],
  templateUrl: './requestpasswordreset.component.html',
  styleUrl: './requestpasswordreset.component.scss',
})
export class RequestpasswordresetComponent implements OnInit {
  private accountSVC = inject(AccountService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  public requestPasswordResetForm: FormGroup;
  public isRequestResetInProgress = false;

  ngOnInit(): void {
    this.requestPasswordResetForm = new FormGroup({
      email: new FormControl(null, Validators.required),
    });
  }

  onRequestPasswordReset() {
    this.isRequestResetInProgress = true;
    this.accountSVC
      .onRequestPasswordReset(this.requestPasswordResetForm.value)
      .subscribe({
        next: (res) => {
          this.snackBar.openFromComponent(CommonsnackbarComponent, {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            data: {
              message: 'Please check your mail for password reset link',
              type: 'success',
            },
            panelClass: 'll-snackbar',
          });
          this.isRequestResetInProgress = false;
          this.router.navigate(['/signin']);
        },
        error: (error) => {
          // this.snackBar.openFromComponent(CommonsnackbarComponent, {
          //   duration: 3000,
          //   horizontalPosition: 'center',
          //   verticalPosition: 'top',
          //   data: {
          //     message: error.error.message,
          //     type: 'error',
          //   },
          //   panelClass: 'll-snackbar',
          // });
          this.isRequestResetInProgress = false;
        },
      });
  }
}
