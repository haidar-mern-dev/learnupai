import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { LearningPlanContentListCardComponent } from '../../../shared/components/learning-plan-content-list-card/learning-plan-content-list-card.component';
import { LearningplanService } from '../../../shared/http/learningplan.service';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FirebaseService } from '../../../shared/http/firebase.service';
import { UserInfo } from '../../../shared/models/userinfo';
import { UsertokenService } from '../../../shared/http/usertoken.service';

@Component({
  selector: 'app-learning-plan-content',
  imports: [LearningPlanContentListCardComponent],
  templateUrl: './learning-plan-content.component.html',
  styleUrl: './learning-plan-content.component.scss',
})
export class LearningPlanContentComponent implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private learningPlanSVC = inject(LearningplanService);
  private activatedRoute = inject(ActivatedRoute);
  private firebaseSVC = inject(FirebaseService);
  private userTokenSVC = inject(UsertokenService);

  public learningPlanId = null;
  public learningPlan = null;
  public contents = [];
  public firebaseLearningPlanContentData: any;
  public currentUser: UserInfo;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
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
          // if (this.contents.length === 0) {
          //   this.onGetStatusofLearningPlanContentStatus();
          // }
        },
      });
  }

  onGetStatusofLearningPlanContentStatus() {
    this.firebaseSVC.data$.subscribe((updatedData) => {
      this.firebaseLearningPlanContentData = updatedData;
      if (
        this.firebaseLearningPlanContentData &&
        this.firebaseLearningPlanContentData.value &&
        this.firebaseLearningPlanContentData.value.event_type ===
          'learningplan_content_populated'
      ) {
        this.onGetLearningPlanDetails();
      }
    });
    this.firebaseSVC.subscribeToData(
      `users/${this.currentUser.payload.user.id}/learningplans/${this.learningPlan['id']}`
    );
  }

  ngOnDestroy(): void {
    this.firebaseSVC.unsubscribeFromData(
      `users/${this.currentUser.payload.user.id}/learningplans/${this.learningPlan['id']}`
    );
  }
}
