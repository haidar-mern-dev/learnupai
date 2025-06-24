import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-learning-plan-training-detailpage',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './learning-plan-training-detailpage.component.html',
  styleUrls: ['./learning-plan-training-detailpage.component.scss']
})
export class LearningPlanTrainingDetailpageComponent {
  public showLegendCard = false;

  toggleLegend(event?: MouseEvent): void {
    event?.stopPropagation();
    this.showLegendCard = !this.showLegendCard;
  }

  closeLegend(): void {
    this.showLegendCard = false;
  }
}
