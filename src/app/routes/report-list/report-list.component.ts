import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-report-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './report-list.component.html',
  styleUrls: ['./report-list.component.scss']
})
export class ReportListComponent {
  isScheduleCardVisible = false;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const scheduleCard = document.getElementById('scheduleCard');
    const exportBtn = target.closest('.export-btn');
    
    if (scheduleCard && !scheduleCard.contains(target) && !exportBtn) {
      this.isScheduleCardVisible = false;
    }
  }

  toggleScheduleCard(event: MouseEvent) {
    event.stopPropagation();
    console.log('Toggling schedule card:', !this.isScheduleCardVisible);
    this.isScheduleCardVisible = !this.isScheduleCardVisible;
  }
}
