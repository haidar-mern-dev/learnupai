import { Component, Inject, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { OrganisationsService } from '../../../http/organisations.service';

@Component({
  selector: 'app-manageorganisationdialog',
  imports: [ReactiveFormsModule],
  templateUrl: './manageorganisationdialog.component.html',
  styleUrl: './manageorganisationdialog.component.scss',
})
export class ManageorganisationdialogComponent {
  public manageOrgForm: FormGroup;
  private organisationSVC = inject(OrganisationsService);
  constructor(
    private dialogRef: MatDialogRef<ManageorganisationdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.manageOrgForm = new FormGroup({
      name: new FormControl(null, Validators.required),
      address: new FormControl('Some Dummy Address Can Goes Here'),
      firstName: new FormControl(null, Validators.required),
      lastName: new FormControl('NA'),
      email: new FormControl(null, Validators.required),
      hrAdmins: new FormControl(0),
      employees: new FormControl(null, Validators.required),
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onSubmitForm() {
    this.organisationSVC
      .onManageOrganisation(this.manageOrgForm.value)
      .subscribe({
        next: (res) => {
          this.onCloseDialog(true);
        },
      });
  }
}
