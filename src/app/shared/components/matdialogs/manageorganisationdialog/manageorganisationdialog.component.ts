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
import {
  Storage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from '@angular/fire/storage';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../../toastr/commonsnackbar/commonsnackbar.component';

@Component({
  selector: 'app-manageorganisationdialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './manageorganisationdialog.component.html',
  styleUrl: './manageorganisationdialog.component.scss',
})
export class ManageorganisationdialogComponent {
  public manageOrgForm: FormGroup;
  private organisationSVC = inject(OrganisationsService);
  private storage = inject(Storage);
  private auth = inject(Auth);
  private snackBar = inject(MatSnackBar);

  public recieveData = null;
  public selectedLogoFile: File | null = null;
  public logoPreviewUrl: string | ArrayBuffer | null = null;
  public isUploadingLogo: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<ManageorganisationdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.recieveData = ReceivedData;
    this.manageOrgForm = new FormGroup({
      name: new FormControl(null, Validators.required),
      address: new FormControl('Some Dummy Address Can Goes Here'),
      firstName: new FormControl(null, Validators.required),
      lastName: new FormControl('NA NA NA', Validators.required),
      email: new FormControl(
        { value: null, disabled: this.recieveData !== null },
        [Validators.required, Validators.email]
      ),
      hrAdmins: new FormControl(0),
      employees: new FormControl(null, Validators.required),
      isActive: new FormControl(true, Validators.required),
      isWhiteLabellingEnabled: new FormControl(false),
      primaryColor: new FormControl('#083df6', [
        Validators.required,
        Validators.pattern(/^#[0-9A-Fa-f]{6}$/),
      ]),
      logo: new FormControl(null),
    });

    if (this.recieveData !== null) {
      this.manageOrgForm.patchValue({
        name: this.recieveData['name'],
        address: this.recieveData['address'],
        firstName: this.recieveData['owner']['firstName'],
        lastName: this.recieveData['owner']['lastName'],
        email: this.recieveData['owner']['email'],
        hrAdmins: 0,
        employees:
          this.recieveData['seatCapacity']?.['seats']?.[2]?.['count'] ?? null,
        isActive: this.recieveData['isActive'],
        isWhiteLabellingEnabled:
          this.recieveData['isWhiteLabellingEnabled'] ?? false,
        primaryColor: this.recieveData['branding']
          ? this.recieveData['branding']['primaryColor']
          : '#083df6',
        logo: this.recieveData['branding']
          ? this.recieveData['branding']['logo']
          : null,
      });
      if (
        this.recieveData['branding'] &&
        this.recieveData['branding']['logo']
      ) {
        this.logoPreviewUrl = this.recieveData['branding']['logo'];
      }
    }

    // Optional: Log auth state changes during component lifecycle
    onAuthStateChanged(this.auth, (user) => {
      if (user) {
        console.log('Firebase Auth User is SIGNED IN:', user.uid);
      } else {
        console.log('Firebase Auth User is SIGNED OUT.');
      }
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onLogoSelected(event: Event): void {
    const element = event.currentTarget as HTMLInputElement;
    let fileList: FileList | null = element.files;

    if (fileList && fileList.length > 0) {
      this.selectedLogoFile = fileList[0];

      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        const img = new Image();
        img.src = e.target?.result as string;

        img.onload = () => {
          const width = img.width;
          const height = img.height;

          if (width <= 164 && height <= 25) {
            this.logoPreviewUrl = e.target?.result as string;
            this.manageOrgForm.controls['logo'].setValue(null);
          } else {
            this.snackBar.openFromComponent(CommonsnackbarComponent, {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              data: {
                message:
                  'Logo dimensions are not within the allowed size (164px x 25px)',
                type: 'error',
              },
              panelClass: 'll-snackbar',
            });
            this.logoPreviewUrl = null;
            this.manageOrgForm.controls['logo'].setValue(null);
          }
        };
      };

      reader.readAsDataURL(this.selectedLogoFile);
    } else {
      this.selectedLogoFile = null;
    }
  }

  async onSubmitForm() {
    if (this.manageOrgForm.invalid) {
      this.manageOrgForm.markAllAsTouched();
      return;
    }
    this.isUploadingLogo = true;

    let payload = this.manageOrgForm.getRawValue();

    try {
      if (this.selectedLogoFile) {
        const logoUrl = await this.uploadLogo();
        payload['logo'] = logoUrl;
      }

      if (this.recieveData !== null) {
        payload['id'] = this.recieveData['id'];
        delete payload['firstName'];
        delete payload['lastName'];
        delete payload['hrAdmins'];
        delete payload['email'];
        delete payload['employees'];
      }

      this.organisationSVC.onManageOrganisation(payload).subscribe({
        next: (res) => {
          this.isUploadingLogo = false;
          this.onCloseDialog(true);
        },
        error: (err) => {
          this.isUploadingLogo = false;
          console.error('Error managing organisation:', err);
        },
      });
    } catch (error) {
      this.isUploadingLogo = false;
      console.error('Error uploading logo:', error);
    }
  }

  private async uploadLogo(): Promise<string> {
    if (!this.selectedLogoFile) {
      throw new Error('No logo file selected for upload.');
    }
    const orgId = this.recieveData?.id ?? 'new';
    const filePath = `organisations/${orgId}/logos/${Date.now()}_${
      this.selectedLogoFile.name
    }`;
    const storageRef = ref(this.storage, filePath);

    const uploadTask = await uploadBytesResumable(
      storageRef,
      this.selectedLogoFile
    );
    const downloadUrl = await getDownloadURL(uploadTask.ref);
    return downloadUrl;
  }
}
