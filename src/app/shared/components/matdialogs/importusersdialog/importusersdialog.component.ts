import { Component, inject, Inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { OrganisationsService } from '../../../http/organisations.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-importusersdialog',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  templateUrl: './importusersdialog.component.html',
  styleUrl: './importusersdialog.component.scss',
})
export class ImportusersdialogComponent {
  public importUsersForm: FormGroup;
  public importInProgress = false;
  public selectedFileName: string | null = null;
  isDragOver = false;

  constructor(
    private dialogRef: MatDialogRef<ImportusersdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private organisationSVC: OrganisationsService
  ) {
    this.importUsersForm = new FormGroup({
      file: new FormControl(null, Validators.required),
    });
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.importUsersForm.patchValue({ file });
      this.selectedFileName = file.name;
    }
  }

  onImportUsers() {
    this.importInProgress = true;
    setTimeout(() => {
      this.importInProgress = false;
      this.onCloseDialog(true);
    }, 1000);
  }

  downloadCSVTemplate() {
    this.organisationSVC.getUserImportTemplate().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'user-import-template.csv';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        // Optionally, alert the user if download fails
        alert('Download failed. Please try again.');
      },
    });
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }
  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }
  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    if (event.dataTransfer && event.dataTransfer.files.length) {
      const file = event.dataTransfer.files[0];
      this.importUsersForm.patchValue({ file: file });
      this.selectedFileName = file.name;
    }
  }
}
