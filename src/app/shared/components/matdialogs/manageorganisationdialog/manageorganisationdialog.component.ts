import { Component, Inject, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { OrganisationsService } from '../../../http/organisations.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-manageorganisationdialog',
  imports: [ReactiveFormsModule, MatSlideToggleModule],
  templateUrl: './manageorganisationdialog.component.html',
  styleUrl: './manageorganisationdialog.component.scss',
})
export class ManageorganisationdialogComponent {
  public manageOrgForm: FormGroup;
  private organisationSVC = inject(OrganisationsService);
  public recieveData = null;
  constructor(
    private dialogRef: MatDialogRef<ManageorganisationdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.recieveData = ReceivedData;
    this.manageOrgForm = new FormGroup({
      name: new FormControl(null, Validators.required),
      address: new FormControl('Some Dummy Address Can Goes Here'),
      firstName: new FormControl(null, Validators.required),
      lastName: new FormControl('NA'),
      email: new FormControl(
        { value: null, disabled: this.recieveData !== null },
        Validators.required
      ),
      hrAdmins: new FormControl(0),
      employees: new FormControl(null, Validators.required),
      isActive: new FormControl(false, Validators.required),
    });
    if (this.recieveData !== null) {
      this.manageOrgForm.patchValue({
        name: this.recieveData['name'],
        address: this.recieveData['address'],
        firstName: this.recieveData['owner']['firstName'],
        lastName: this.recieveData['owner']['lastName'],
        email: this.recieveData['owner']['email'],
        hrAdmins: 0,
        employees: this.recieveData['seatCapacity']['seats'][2]['count'],
        isActive: this.recieveData['isActive'],
      });
    }
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onSubmitForm() {
    let payload = this.manageOrgForm.value;
    if (this.recieveData !== null) {
      payload['id'] = this.recieveData['id'];
      // Need to fix this from Backend later
      delete payload['firstName'];
      delete payload['lastName'];
      delete payload['hrAdmins'];
      delete payload['employees'];
    } else {
      delete payload['isActive'];
    }
    this.organisationSVC.onManageOrganisation(payload).subscribe({
      next: (res) => {
        this.onCloseDialog(true);
      },
    });
  }
}
