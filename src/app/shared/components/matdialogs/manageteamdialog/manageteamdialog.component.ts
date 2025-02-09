import { Component, Inject, inject } from '@angular/core';
import { OrganisationsService } from '../../../http/organisations.service';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-manageteamdialog',
  imports: [ReactiveFormsModule, MatSelectModule],
  templateUrl: './manageteamdialog.component.html',
  styleUrl: './manageteamdialog.component.scss',
})
export class ManageteamdialogComponent {
  private organisationSVC = inject(OrganisationsService);

  public manageTeamForm: FormGroup;
  public recieveData = null;
  public organisationDetails = null;
  public availableManagers = [];
  public availableEmployees = [];
  public isManagerListLoading = true;

  constructor(
    private dialogRef: MatDialogRef<ManageteamdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.organisationDetails = JSON.parse(
      localStorage.getItem('organisationDetails')
    );
    this.onGetManagerListForDropdown();
    this.recieveData = ReceivedData;
    this.manageTeamForm = new FormGroup({
      name: new FormControl(null, Validators.required),
      description: new FormControl(null, Validators.required),
      managerId: new FormControl(null, Validators.required),
      organizationId: new FormControl(this.organisationDetails['id']),
      employees: new FormControl([]),
    });
    if (this.recieveData !== null) {
      this.manageTeamForm.patchValue({
        name: this.recieveData['name'],
        description: this.recieveData['description'],
        managerId: this.recieveData['manager']['id'],
      });
      this.onGetTeamDetailsById(this.recieveData['id']);
    }
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onSubmitForm() {
    let payload = this.manageTeamForm.value;
    delete payload['employees'];
    if (this.recieveData !== null) {
      payload['id'] = this.recieveData['id'];
      delete payload['organizationId'];
    }
    this.organisationSVC.onManageTeam(payload).subscribe({
      next: (data) => {
        let teamId = null;
        if (this.recieveData !== null) {
          teamId = data['payload']['team']['id'];
        } else {
          teamId = data['payload']['id'];
        }
        let payload = {
          teamId,
          userIds: this.manageTeamForm.get('employees').value,
        };
        this.onAddUsersToTeam(payload);
      },
    });
  }

  onGetManagerListForDropdown() {
    let payload = {
      organizationId: this.organisationDetails['id'],
      role: 'MANAGER',
      searchKey: null,
    };
    this.organisationSVC.onGetUserListForDropdown(payload).subscribe({
      next: (data) => {
        this.availableManagers = [...data['payload']];
        this.isManagerListLoading = false;
        this.onGetEmployeeListForDropdown();
      },
    });
  }

  onGetEmployeeListForDropdown() {
    let payload = {
      organizationId: this.organisationDetails['id'],
      role: 'EMPLOYEE',
      searchKey: null,
    };
    this.organisationSVC.onGetUserListForDropdown(payload).subscribe({
      next: (data) => {
        this.availableEmployees = [...data['payload']];
      },
    });
  }

  onGetTeamDetailsById(teamId: string) {
    this.organisationSVC.onGetTeamDetailsById(teamId).subscribe({
      next: (res) => {
        let users = res['payload']['users'].map((user) => user.id);
        this.manageTeamForm.patchValue({
          employees: users,
        });
      },
    });
  }

  onAddUsersToTeam(payload: object) {
    this.organisationSVC.onAddUsersToTeam(payload).subscribe({
      next: (res) => {
        this.onCloseDialog(true);
      },
    });
  }
}
