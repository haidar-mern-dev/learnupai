import { Component, Input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-learning-team-members-statics',
  standalone: true,
  imports: [MatTooltipModule],
  templateUrl: './learning-team-members-statics.component.html',
  styleUrl: './learning-team-members-statics.component.scss'
})
export class LearningTeamMembersStaticsComponent {
  @Input() startedPercent!: number;
  @Input() completedPercent!: number;
  @Input() averageScore!: number;
}
