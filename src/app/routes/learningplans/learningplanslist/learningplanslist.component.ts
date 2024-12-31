import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LearningPlanCardComponent } from '../../../shared/components/learning-plan-card/learning-plan-card.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-learningplanslist',
  imports: [RouterLink,LearningPlanCardComponent,CommonModule],
  templateUrl: './learningplanslist.component.html',
  styleUrl: './learningplanslist.component.scss',
})
export class LearningplanslistComponent implements OnInit {
  learningplanslist:any=[];
  activeTab: string = 'in-progress';

  ngOnInit(): void {
    // this.learningplanslist={name: 'Learning'}
    
  }
  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

}
