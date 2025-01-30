import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LearningPlanCardComponent } from '../../../shared/components/learning-plan-card/learning-plan-card.component';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LearningplanService } from '../../../shared/http/learningplan.service';
import { AccountService } from '../../../shared/http/account.service';
import { UserInfo } from '../../../shared/models/userinfo';
import { UsertokenService } from '../../../shared/http/usertoken.service';

@Component({
  selector: 'app-learningplanslist',
  imports: [RouterLink, LearningPlanCardComponent, CommonModule],
  templateUrl: './learningplanslist.component.html',
  styleUrl: './learningplanslist.component.scss',
})
export class LearningplanslistComponent implements OnInit {
  private learningSVC = inject(LearningplanService);
  private accountSVC = inject(AccountService);
  private platformId = inject(PLATFORM_ID);
  private userTokenSVC = inject(UsertokenService);

  public learningplanslist: any = [];
  public activeTab: string = 'active';
  public filteredLearningPlans = [];
  public learningPlanListPayload = {
    status: ['APPROVED'],
    teamIds: [],
    userIds: [],
    searchKey: null,
  };
  public currentUser: UserInfo;

  constructor(private router: Router) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
        this.onGetOrgHierarchy();
      });
    }
  }

  onSwitchLPList(tab: string) {
    this.activeTab = tab;
  }

  onGetOrgHierarchy() {
    this.accountSVC.onGetOrgHierarchy().subscribe({
      next: (res) => {
        this.learningPlanListPayload.teamIds = res['payload']['teams'].map(
          (id) => id._id
        );
        this.onGetLearningPlans();
      },
    });
  }

  onGetLearningPlans() {
    let payload = this.learningPlanListPayload;
    this.learningSVC.onGetLearningPlans(payload).subscribe({
      next: (res) => {
        this.filteredLearningPlans = res['payload'];
      },
    });
  }
}
