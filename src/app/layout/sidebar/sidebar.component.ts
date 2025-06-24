import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ORGANIZATION_ANALYTICS_SVG, TEAM_ANALYTICS_SVG, EMPLOYEE_ANALYTICS_SVG, LEARNING_PLAN_ANALYTICS_SVG, FEEDBACK_ANALYTICS_SVG, REPORTS_LIST_SVG } from '../../shared/icons';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {

  organizationAnalyticsSvg: SafeHtml;
  teamAnalyticsSvg: SafeHtml;
  employeeAnalyticsSvg: SafeHtml;
  learningPlanAnalyticsSvg: SafeHtml;
  feedbackAnalyticsSvg: SafeHtml;
  reportsListSvg: SafeHtml;

  constructor(private sanitizer: DomSanitizer) {
    this.organizationAnalyticsSvg = this.sanitizer.bypassSecurityTrustHtml(ORGANIZATION_ANALYTICS_SVG);
    this.teamAnalyticsSvg = this.sanitizer.bypassSecurityTrustHtml(TEAM_ANALYTICS_SVG);
    this.employeeAnalyticsSvg = this.sanitizer.bypassSecurityTrustHtml(EMPLOYEE_ANALYTICS_SVG);
    this.learningPlanAnalyticsSvg = this.sanitizer.bypassSecurityTrustHtml(LEARNING_PLAN_ANALYTICS_SVG);
    this.feedbackAnalyticsSvg = this.sanitizer.bypassSecurityTrustHtml(FEEDBACK_ANALYTICS_SVG);
    this.reportsListSvg = this.sanitizer.bypassSecurityTrustHtml(REPORTS_LIST_SVG);
  }
} 