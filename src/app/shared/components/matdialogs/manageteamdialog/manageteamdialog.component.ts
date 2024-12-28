import { Component, Inject, inject } from '@angular/core';
import { OrganisationsService } from '../../../http/organisations.service';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-manageteamdialog',
  imports: [ReactiveFormsModule],
  templateUrl: './manageteamdialog.component.html',
  styleUrl: './manageteamdialog.component.scss',
})
export class ManageteamdialogComponent {
  private organisationSVC = inject(OrganisationsService);

  public manageTeamForm: FormGroup;
  public recieveData = null;
  public organisationDetails = null;
  public availableManagers = [];

  constructor(
    private dialogRef: MatDialogRef<ManageteamdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.organisationDetails = JSON.parse(
      localStorage.getItem('organisationDetails')
    );
    this.onGetUserListForDropdown();
    this.manageTeamForm = new FormGroup({
      name: new FormControl(null, Validators.required),
      description: new FormControl(null, Validators.required),
      managerId: new FormControl(null, Validators.required),
      organizationId: new FormControl(this.organisationDetails['id']),
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onSubmitForm() {
    let payload = this.manageTeamForm.value;
    this.organisationSVC.onManageTeam(payload).subscribe({
      next: (data) => {
        this.onCloseDialog(true);
      },
    });
  }

  onGetUserListForDropdown() {
    let payload = {
      organizationId: this.organisationDetails['id'],
      role: 'MANAGER',
      searchKey: null,
    };
    this.organisationSVC.onGetUserListForDropdown(payload).subscribe({
      next: (data) => {
        this.availableManagers = [...data['payload']];
      },
    });
  }
}
