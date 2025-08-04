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
  public currentStep = 1;
  public searchQuery = '';
  public selectedUsers: string[] = [];
  public filteredEmployees = [];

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
      name: new FormControl('', [Validators.required, Validators.minLength(2)]),
      description: new FormControl('', [
        Validators.required,
        Validators.minLength(10),
      ]),
      managerId: new FormControl('', Validators.required),
      organizationId: new FormControl(this.organisationDetails['id']),
      employees: new FormControl([]),
    });
    if (this.recieveData !== null) {
      this.manageTeamForm.patchValue({
        name: this.recieveData['name'],
        description: this.recieveData['description'],
        managerId: this.recieveData['manager']['id'],
      });
    }
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onUpdateTeam() {
    let payload = {
      id: this.recieveData['id'],
      name: this.manageTeamForm.get('name')?.value?.trim(),
      description: this.manageTeamForm.get('description')?.value?.trim(),
      managerId: this.manageTeamForm.get('managerId')?.value,
      organizationId: this.organisationDetails['id'],
    };

    this.organisationSVC.onManageTeam(payload).subscribe({
      next: (data) => {
        this.onCloseDialog(true);
      },
      error: (error) => {
        console.error('Error updating team:', error);
      },
    });
  }

  private onCreateNewTeam() {
    const payload = {
      name: this.manageTeamForm.get('name')?.value?.trim(),
      description: this.manageTeamForm.get('description')?.value?.trim(),
      managerId: this.manageTeamForm.get('managerId')?.value,
      organizationId: this.organisationDetails['id'],
    };

    this.organisationSVC.onManageTeam(payload).subscribe({
      next: (data) => {
        // Team created successfully, return the team data for further processing
        // The parent component can handle opening a learner selection dialog
        const newTeam = {
          ...data['payload'],
          needsLearnerSelection: true,
        };
        this.onCloseDialog(newTeam);
      },
      error: (error) => {
        console.error('Error creating team:', error);
        // Handle error (could show toast or keep dialog open with error message)
      },
    });
  }

  private onUpdateExistingTeam() {
    let payload = this.manageTeamForm.value;
    delete payload['employees'];
    payload['id'] = this.recieveData['id'];
    delete payload['organizationId'];

    this.organisationSVC.onManageTeam(payload).subscribe({
      next: (data) => {
        let teamId = data['payload']['team']['id'];
        let addUsersPayload = {
          teamId,
          userIds: this.manageTeamForm.get('employees')?.value || [],
        };
        this.onAddUsersToTeam(addUsersPayload);
      },
      error: (error) => {
        console.error('Error updating team:', error);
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
        // Initialize filteredEmployees when we get the employee list
        if (this.currentStep === 2) {
          this.filteredEmployees = [...this.availableEmployees];
        }
        if (this.recieveData != null) {
          // Get team details and initialize selected users
          this.organisationSVC
            .onGetTeamDetailsById(this.recieveData['id'])
            .subscribe({
              next: (res) => {
                const users = res['payload']['users'].map((user) => user.id);
                this.selectedUsers = [...users];
                this.manageTeamForm.patchValue({
                  employees: users,
                });
              },
            });
        }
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

  /**
   * Validates if the form is valid for the first step (team creation)
   * Only checks name, description, and managerId for initial creation
   */
  isFormValidForFirstStep(): boolean {
    if (this.recieveData !== null) {
      // If editing, use the full form validation
      return this.manageTeamForm.valid;
    }

    // For new team creation, only validate the first step fields
    const nameControl = this.manageTeamForm.get('name');
    const descriptionControl = this.manageTeamForm.get('description');
    const managerIdControl = this.manageTeamForm.get('managerId');

    return !!(
      nameControl?.valid &&
      descriptionControl?.valid &&
      managerIdControl?.valid &&
      nameControl?.value?.trim() &&
      descriptionControl?.value?.trim() &&
      managerIdControl?.value
    );
  }

  onNextStep() {
    if (this.currentStep === 1 && this.isFormValidForFirstStep()) {
      this.currentStep = 2;
      // Initialize filteredEmployees with all available employees
      this.filteredEmployees = [...this.availableEmployees];
    }
  }

  onPreviousStep() {
    if (this.currentStep === 2) {
      this.currentStep = 1;
    }
  }

  onSearchUsers(event: any) {
    this.searchQuery = event.target.value;
    this.filterEmployees();
  }

  filterEmployees() {
    if (!this.searchQuery) {
      this.filteredEmployees = [...this.availableEmployees];
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.filteredEmployees = this.availableEmployees.filter(
      (employee) =>
        employee.firstName.toLowerCase().includes(query) ||
        employee.lastName.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query)
    );
  }

  toggleUserSelection(userId: string) {
    const index = this.selectedUsers.indexOf(userId);
    if (index === -1) {
      this.selectedUsers.push(userId);
    } else {
      this.selectedUsers.splice(index, 1);
    }
  }

  isUserSelected(userId: string): boolean {
    return this.selectedUsers.includes(userId);
  }

  unselectAll() {
    this.selectedUsers = [];
  }

  onCreateTeamWithUsers() {
    if (this.selectedUsers.length === 0) {
      return;
    }

    if (this.recieveData === null) {
      this.onCreateNewTeam();
    } else {
      // Update users for existing team
      const payload = {
        teamId: this.recieveData['id'],
        userIds: this.selectedUsers,
      };
      this.onAddUsersToTeam(payload);
    }
  }

  getSelectedUsersCount(): string {
    return `${this.selectedUsers.length} users selected`;
  }
}
