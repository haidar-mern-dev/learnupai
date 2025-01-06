import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-learning-plan-content-list-card',
  imports: [],
  templateUrl: './learning-plan-content-list-card.component.html',
  styleUrl: './learning-plan-content-list-card.component.scss'
})
export class LearningPlanContentListCardComponent {
  @Input() index: number = 0;
  @Input() title: string = '';
  @Input() duration: string = '';
  @Input() contentType: string = '';
  @Input() dueDate: string = '';
  @Output() delete = new EventEmitter<void>();

  isHovered = false;

  toggleHover(state: boolean) {
    this.isHovered = state;
  }

}
