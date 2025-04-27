import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  PLATFORM_ID,
} from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { UtilityService } from '../../non-http/utility.service';
import { UsertokenService } from '../../http/usertoken.service';
import { UserInfo } from '../../models/userinfo';
import { DatePipe, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-learning-plan-card',
  imports: [MatMenuModule, DatePipe],
  templateUrl: './learning-plan-card.component.html',
  styleUrl: './learning-plan-card.component.scss',
})
export class LearningPlanCardComponent implements OnInit {
  public utilitySVC = inject(UtilityService);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);

  title!: string;
  status!: string;
  timePerWeek!: string;
  userCount!: number;
  dueDate!: string;
  @Input() planDetails!: any;
  @Output() onDelete = new EventEmitter<any>();
  @Output() onPause = new EventEmitter<any>();
  @Output() onManageAudience = new EventEmitter<any>();
  @Output() onDuplicate = new EventEmitter<any>();
  @Input() learningPlanStatus = null;
  @Input() isPersonalPlan = false;
  @Input() kind = 'ONGOING';
  public currentUser: UserInfo;

  constructor(private router: Router) {}
  ngOnInit(): void {
    this.title = this.planDetails.title;
    this.status = this.planDetails.status;
    this.timePerWeek = this.planDetails.timePerWeek;
    this.userCount = this.planDetails.userCount;
    this.dueDate = this.planDetails.dueDate;
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
    }
  }

  redirectTo(event) {
    if (
      !(
        event.target?.classList.contains('menu-button') ||
        event.target?.classList.contains('menu-button-svg')
      )
    ) {
      this.router.navigate([
        `/learning-plans/details/${this.planDetails.learningPlanId}`,
      ]);
    }
  }

  onDeleteLearningPlan(id: string) {
    this.onDelete.emit(id);
  }

  onPauseLearningPlan(id: string) {
    this.onPause.emit(id);
  }

  onManageAudienceinLearningPlan(id: string) {
    this.onManageAudience.emit(id);
  }

  onDuplicateLearningPlan(id: string) {
    this.onDuplicate.emit(id);
  }
}
