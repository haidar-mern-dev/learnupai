import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { UtilityService } from '../../non-http/utility.service';

@Component({
  selector: 'app-learning-plan-content-list-card',
  imports: [],
  templateUrl: './learning-plan-content-list-card.component.html',
  styleUrl: './learning-plan-content-list-card.component.scss',
})
export class LearningPlanContentListCardComponent {
  private router = inject(Router);
  public utilitySVC = inject(UtilityService);

  @Input() index: number = 0;
  @Input() title: string = '';
  @Input() duration: string = '';
  @Input() contentType: string = '';
  @Input() dueDate: string = '';
  @Input() refId: string = '';
  @Output() delete = new EventEmitter<void>();

  isHovered = false;

  toggleHover(state: boolean) {
    this.isHovered = state;
  }

  onRouteToExtractionPage(title: string, refId: string) {
    let receivedTitle = title
      .toLowerCase()
      .replaceAll(' ', '-')
      .replace(/[^\w\-]/g, '');
    let receivedRefId = refId;
    this.router.navigate([`/content/${receivedRefId}/${receivedTitle}`]);
  }
}
