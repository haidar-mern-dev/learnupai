import { Component, Inject, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { OrganisationsService } from '../../../http/organisations.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ROLES } from '../../../constants/roles';

@Component({
  selector: 'app-manageuserdialog',
  imports: [ReactiveFormsModule],
  templateUrl: './manageuserdialog.component.html',
  styleUrl: './manageuserdialog.component.scss',
})
export class ManageuserdialogComponent {
  private organisationSVC = inject(OrganisationsService);

  public manageUserForm: FormGroup;
  public recieveData = null;
  public organisationDetails = null;
  public availableRoles = ROLES.filter(
    (item) => item.value !== 'ACCOUNT_OWNER'
  );

  constructor(
    private dialogRef: MatDialogRef<ManageuserdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.recieveData = ReceivedData;
    this.organisationDetails = JSON.parse(
      localStorage.getItem('organisationDetails')
    );
    this.manageUserForm = new FormGroup({
      firstName: new FormControl(null, Validators.required),
      lastName: new FormControl(null, Validators.required),
      email: new FormControl(
        { value: null, disabled: this.recieveData !== null },
        [
          Validators.required,
          Validators.email,
          Validators.pattern(
            /^[_a-zA-Z0-9-]+(\.[_a-zA-Z0-9]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*(\.[a-zA-Z]{2,4})$/
          ),
        ]
      ),
      role: new FormControl(
        { value: 'EMPLOYEE', disabled: this.recieveData !== null },
        Validators.required
      ),
      organizationId: new FormControl(this.organisationDetails['id']),
    });
    if (this.recieveData !== null) {
      this.manageUserForm.patchValue({
        firstName: this.recieveData['firstName'],
        lastName: this.recieveData['lastName'],
        email: this.recieveData['email'],
        role: this.recieveData['role'],
        organizationId: this.organisationDetails['id'],
      });
    }
  }

  onSubmitForm() {
    let payload = this.manageUserForm.value;
    if (this.manageUserForm.value.email) {
      payload.email = this.manageUserForm.value.email.toLowerCase();
    }
    if (this.recieveData !== null && this.recieveData['id']) {
      payload['id'] = this.recieveData['id'];
      delete payload['organizationId'];
      delete payload['email'];
      delete payload['role'];
    }
    this.organisationSVC.onManageUser(payload).subscribe({
      next: (res) => {
        this.onCloseDialog(true);
      },
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }
}
