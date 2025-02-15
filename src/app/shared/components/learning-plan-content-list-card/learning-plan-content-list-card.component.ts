import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  PLATFORM_ID,
} from '@angular/core';
import { Router } from '@angular/router';
import { UtilityService } from '../../non-http/utility.service';
import { LearningplanService } from '../../http/learningplan.service';
import { UserInfo } from '../../models/userinfo';
import { UsertokenService } from '../../http/usertoken.service';
import { isPlatformBrowser, NgClass } from '@angular/common';

@Component({
  selector: 'app-learning-plan-content-list-card',
  imports: [NgClass],
  templateUrl: './learning-plan-content-list-card.component.html',
  styleUrl: './learning-plan-content-list-card.component.scss',
})
export class LearningPlanContentListCardComponent implements OnInit {
  private router = inject(Router);
  public utilitySVC = inject(UtilityService);
  private learningPlanSVC = inject(LearningplanService);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);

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

  public currentUser: UserInfo;
  isHovered = false;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
    }
  }

  toggleHover(state: boolean) {
    this.isHovered = state;
  }

  onRouteToExtractionPage(title: string, refId: string) {
    let receivedTitle = title
      .toLowerCase()
      .replaceAll(' ', '-')
      .replace(/[^\w\-]/g, '');
    let receivedRefId = refId;
    if (
      this.currentUser.payload.user.role === 'EMPLOYEE' &&
      !this.learningPlanDetails.isPersonalPlan
    ) {
      this.router.navigate([`/content/${this.contentId}/${receivedTitle}`], {
        queryParams: {
          learningplanid: this.learningPlanDetails.id,
        },
      });
    } else {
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
