import { NgClass } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-manageaudience',
  imports: [NgClass],
  templateUrl: './manageaudience.component.html',
  styleUrl: './manageaudience.component.scss',
})
export class ManageaudienceComponent {
  public allCandidates = null;
  public selectedTeamId = null;
  public learningPlanId = null;
  public addRemoveAudiencePayload = {
    learningPlanId: null,
    userIds: [],
    teamIds: [],
  };
  public selectedUserIds: Set<any> = new Set();

  constructor(
    private dialogRef: MatDialogRef<ManageaudienceComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    this.allCandidates = ReceivedData['candidates'];
    this.selectedUserIds = new Set(
      this.allCandidates
        .filter((item) => item.isSelected)
        .map((user) => user.id)
    );
    this.addRemoveAudiencePayload.userIds = [...this.selectedUserIds];
    this.addRemoveAudiencePayload.teamIds.push(ReceivedData['teamId']);
    this.addRemoveAudiencePayload.learningPlanId =
      ReceivedData['learningPlanId'];
  }

  onCloseDialog(payload: object) {
    this.dialogRef.close(payload);
  }

  toggleUserSelection(user) {
    if (this.selectedUserIds.has(user.id)) {
      this.selectedUserIds.delete(user.id);
      user.isSelected = false;
    } else {
      this.selectedUserIds.add(user.id);
      user.isSelected = true;
    }
    this.addRemoveAudiencePayload.userIds = [...this.selectedUserIds];
  }

  onContinueWithUserSelection() {
    this.onCloseDialog(this.addRemoveAudiencePayload);
  }
}
