import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-team-members-card',
  standalone: true,
  imports: [NgClass],
  templateUrl: './team-members-card.component.html',
  styleUrls: ['./team-members-card.component.scss']
})
export class TeamMembersCardComponent {
  @Input() startedPercent: number = 0;
  @Input() completedPercent: number = 0;
  @Input() infoIconSvg: string | null = null;
} 