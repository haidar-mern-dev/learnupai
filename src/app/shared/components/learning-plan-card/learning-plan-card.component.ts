import { Component, inject, Input, OnInit } from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { UtilityService } from '../../non-http/utility.service';

@Component({
  selector: 'app-learning-plan-card',
  imports: [MatMenuModule],
  templateUrl: './learning-plan-card.component.html',
  styleUrl: './learning-plan-card.component.scss',
})
export class LearningPlanCardComponent implements OnInit {
  public utilitySVC = inject(UtilityService);

  title!: string;
  status!: string;
  timePerWeek!: string;
  userCount!: number;
  dueDate!: string;
  @Input() planDetails!: any;

  constructor(private router: Router) {}
  ngOnInit(): void {
    this.title = this.planDetails.title;
    this.status = this.planDetails.status;
    this.timePerWeek = this.planDetails.timePerWeek;
    this.userCount = this.planDetails.userCount;
    this.dueDate = this.planDetails.dueDate;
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
}
