import { Component } from '@angular/core';
import { LearningPlanContentListCardComponent } from '../../../shared/components/learning-plan-content-list-card/learning-plan-content-list-card.component';

@Component({
  selector: 'app-learning-plan-content',
  imports: [LearningPlanContentListCardComponent],
  templateUrl: './learning-plan-content.component.html',
  styleUrl: './learning-plan-content.component.scss'
})
export class LearningPlanContentComponent {
  users=2;
  dueDate='Jan 14, 2025';
  timePerWeek='4h/week';
  items = [
    { title: 'SEO Marketing title 1', duration: '4 min read', contentType: 'Content type', dueDate: 'Due date Jan 24, 2024' },
    { title: 'SEO Marketing title 2', duration: '4 min read', contentType: 'Content type', dueDate: 'Due date Jan 24, 2024' },
    { title: 'SEO Marketing title 3', duration: '4 min read', contentType: 'Content type', dueDate: 'Due date Jan 24, 2024' },
    { title: 'SEO Marketing title 4', duration: '4 min read', contentType: 'Content type', dueDate: 'Due date Jan 24, 2024' }
  ];

  handleDelete(item: any) {
    
  }
  
}
