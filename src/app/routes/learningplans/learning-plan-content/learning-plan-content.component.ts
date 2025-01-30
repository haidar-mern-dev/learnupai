import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { LearningPlanContentListCardComponent } from '../../../shared/components/learning-plan-content-list-card/learning-plan-content-list-card.component';
import { LearningplanService } from '../../../shared/http/learningplan.service';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-learning-plan-content',
  imports: [LearningPlanContentListCardComponent],
  templateUrl: './learning-plan-content.component.html',
  styleUrl: './learning-plan-content.component.scss',
})
export class LearningPlanContentComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private learningPlanSVC = inject(LearningplanService);
  private activatedRoute = inject(ActivatedRoute);

  public learningPlanId = null;
  public learningPlan = null;
  public contents = [];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.activatedRoute.params.subscribe((params) => {
        this.learningPlanId = params['id'];
        this.onGetLearningPlanDetails();
      });
    }
  }

  handleDelete(item: any) {}

  onGetLearningPlanDetails() {
    this.learningPlanSVC
      .onGetLearningPlanDetails(this.learningPlanId)
      .subscribe({
        next: (res) => {
          this.learningPlan = res['payload']['learningPlan'];
          this.contents = res['payload']['contents'];
        },
      });
  }
}
