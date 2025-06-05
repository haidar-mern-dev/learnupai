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
import { DatePipe, isPlatformBrowser, NgClass } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { ImprovecontentdialogComponent } from '../matdialogs/improvecontentdialog/improvecontentdialog.component';

@Component({
  selector: 'app-learning-plan-content-list-card',
  imports: [NgClass, DatePipe, MatTooltipModule],
  templateUrl: './learning-plan-content-list-card.component.html',
  styleUrl: './learning-plan-content-list-card.component.scss',
})
export class LearningPlanContentListCardComponent implements OnInit {
  private router = inject(Router);
  public utilitySVC = inject(UtilityService);
  private learningPlanSVC = inject(LearningplanService);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);
  private dialog = inject(MatDialog);

  @Input() index: number = 0;
  @Output() delete = new EventEmitter<void>();
  @Input() learningPlanDetails = null;
  @Input() content = null;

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
      this.router.navigate([`/content/${this.content.id}/${receivedTitle}`], {
        queryParams: {
          learningplanid: this.learningPlanDetails.id,
        },
      });
    } else {
      if (this.learningPlanDetails.approvalType === 'MANUAL') {
        this.router.navigate([`/content/${receivedRefId}/${receivedTitle}`], {
          queryParams: {
            isApproved: this.content.isApproved,
            approvalType: this.learningPlanDetails.approvalType,
            lpId: this.learningPlanDetails.id,
            lpContentId: this.content.learningPlanContentId,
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
      contentId: this.content.id,
      isApproved: false,
    };
    this.learningPlanSVC.onApproveRejectLearningPlanContent(payload).subscribe({
      next: (res) => {
        window.location.reload();
      },
    });
  }

  onRejectReplaceLearningPlanContent(event, content) {
    event.stopPropagation();
    let payload = {
      learningPlanContentId: content.learningPlanContentId,
    };
    this.learningPlanSVC.onRejectReplaceLearningPlanContent(payload).subscribe({
      next: (res) => {
        window.location.reload();
      },
    });
  }

  onImproveContent(event, contentId: string) {
    event.stopPropagation();
    const dialogRef = this.dialog.open(ImprovecontentdialogComponent, {
      width: '50%',
      panelClass: 'improve-content-dialog',
      data: {
        contentId: contentId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        window.location.reload();
      }
    });
  }
}
