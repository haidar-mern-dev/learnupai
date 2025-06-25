import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-learning-team-members-statics',
  imports: [],
  templateUrl: './learning-team-members-statics.component.html',
  styleUrl: './learning-team-members-statics.component.scss'
})
export class LearningTeamMembersStaticsComponent {
  @Input() startedPercent!: number;
  @Input() completedPercent!: number;
  @Input() averageScore!: number;
}
