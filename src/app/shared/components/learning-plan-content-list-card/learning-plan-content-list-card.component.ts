import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { UtilityService } from '../../non-http/utility.service';
import { LearningplanService } from '../../http/learningplan.service';

@Component({
  selector: 'app-learning-plan-content-list-card',
  imports: [],
  templateUrl: './learning-plan-content-list-card.component.html',
  styleUrl: './learning-plan-content-list-card.component.scss',
})
export class LearningPlanContentListCardComponent {
  private router = inject(Router);
  public utilitySVC = inject(UtilityService);
  private learningPlanSVC = inject(LearningplanService);

  @Input() index: number = 0;
  @Input() title: string = '';
  @Input() duration: string = '';
  @Input() contentType: string = '';
  @Input() dueDate: string = '';
  @Input() refId: string = '';
  @Output() delete = new EventEmitter<void>();
  @Input() learningPlanDetails = null;
  @Input() isApproved = false;
  @Input() contentId = null;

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
    console.log(this.isApproved);
    console.log(this.learningPlanDetails.approvalType);
    if (this.learningPlanDetails.approvalType === 'MANUAL') {
      this.router.navigate([`/content/${receivedRefId}/${receivedTitle}`], {
        queryParams: {
          isApproved: this.isApproved,
          approvalType: this.learningPlanDetails.approvalType,
          lpId: this.learningPlanDetails.id,
        },
      });
    } else {
      this.router.navigate([`/content/${receivedRefId}/${receivedTitle}`]);
    }
  }

  onRemoveContent(event) {
    event.stopPropagation();
    let payload = {
      learningPlanId: this.learningPlanDetails.id,
      contentId: this.contentId,
      isApproved: false,
    };
    this.learningPlanSVC.onApproveRejectLearningPlanContent(payload).subscribe({
      next: (res) => {
        window.location.reload();
      },
    });
  }
}
