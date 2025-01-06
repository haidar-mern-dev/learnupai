import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-learning-plan-card',
  imports: [],
  templateUrl: './learning-plan-card.component.html',
  styleUrl: './learning-plan-card.component.scss'
})
export class LearningPlanCardComponent {
  @Input() title!: string;
  @Input() status!: string;
  @Input() timePerWeek!: string;
  @Input() users!: number;
  @Input() dueDate!: string;

}
