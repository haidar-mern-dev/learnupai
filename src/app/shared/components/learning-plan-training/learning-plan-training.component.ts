import { Component, Input, OnInit } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { LearningPlanTrainingDetailpageComponent } from '../learning-plan-training-detailpage/learning-plan-training-detailpage.component';

@Component({
  selector: 'app-learning-plan-training',
  imports: [CommonModule, NgClass],
  templateUrl: './learning-plan-training.component.html',
  styleUrl: './learning-plan-training.component.scss'
})
export class LearningPlanTrainingComponent implements OnInit {
  @Input() members: any[] = [];
  @Input() learningPlanId: string = '';
  constructor(private dialog: MatDialog) {}
  ngOnInit(): void {
    console.log('members',this.members);
  }
  openDetailModal() {
    this.dialog.open(LearningPlanTrainingDetailpageComponent, {
      width: '70%',
      maxWidth: '70vw',
      height: '70vh',
      panelClass: 'lp-detail-modal',
      autoFocus: false,
      data: { learningPlanId: this.learningPlanId }
    });
  }
}
