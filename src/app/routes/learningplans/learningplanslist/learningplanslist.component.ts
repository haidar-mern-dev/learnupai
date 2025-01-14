import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LearningPlanCardComponent } from '../../../shared/components/learning-plan-card/learning-plan-card.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-learningplanslist',
  imports: [RouterLink, LearningPlanCardComponent, CommonModule],
  templateUrl: './learningplanslist.component.html',
  styleUrl: './learningplanslist.component.scss',
})
export class LearningplanslistComponent implements OnInit {
  learningplanslist: any = [];
  activeTab: string = 'active';
  filteredLearningPlans: any;
  constructor(private router: Router) {}
  ngOnInit(): void {
    for (let i = 0; i < 5; i++)
      this.learningplanslist.push({
        title: 'SEO Marketing',
        id: 2,
        status: 'active',
        timePerWeek: '4h/week',
        dueDate: 'Jan 24, 2025',
        users: 2,
      });
      this.filteredLearningPlans=this.learningplanslist;
  }
  setActiveTab(tab: string) {
    this.filteredLearningPlans = this.learningplanslist.filter(plan => plan.status === tab)
    this.activeTab = tab;
  }
}
