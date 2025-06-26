import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-team-members-card',
  standalone: true,
  imports: [NgClass, MatTooltipModule],
  templateUrl: './team-members-card.component.html',
  styleUrls: ['./team-members-card.component.scss']
})
export class TeamMembersCardComponent {
  @Input() startedPercent: number = 0;
  @Input() completedPercent: number = 0;
  @Input() infoIconSvg: string | null = null;
} 