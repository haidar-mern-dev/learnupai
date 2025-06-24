import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { LearningPlanTrainingDetailpageComponent } from '../learning-plan-training-detailpage/learning-plan-training-detailpage.component';

@Component({
  selector: 'app-learning-plan-training',
  imports: [],
  templateUrl: './learning-plan-training.component.html',
  styleUrl: './learning-plan-training.component.scss'
})
export class LearningPlanTrainingComponent {
  constructor(private dialog: MatDialog) {}

  openDetailModal() {
    this.dialog.open(LearningPlanTrainingDetailpageComponent, {
      width: '70%',
      maxWidth: '70vw',
      height: '70vh',
      panelClass: 'lp-detail-modal',
      autoFocus: false
    });
  }
}
