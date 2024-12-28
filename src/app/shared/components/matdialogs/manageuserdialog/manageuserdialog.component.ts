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
  public availableRoles = ROLES;

  constructor(
    private dialogRef: MatDialogRef<ManageuserdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.organisationDetails = JSON.parse(
      localStorage.getItem('organisationDetails')
    );
    this.manageUserForm = new FormGroup({
      firstName: new FormControl(null, Validators.required),
      lastName: new FormControl(null, Validators.required),
      email: new FormControl(null, Validators.required),
      role: new FormControl(null, Validators.required),
      organizationId: new FormControl(this.organisationDetails['id']),
    });
  }

  onSubmitForm() {
    this.organisationSVC.onManageUser(this.manageUserForm.value).subscribe({
      next: (res) => {
        this.onCloseDialog(true);
      },
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }
}
