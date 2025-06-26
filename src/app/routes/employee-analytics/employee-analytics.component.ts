import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../shared/http/analytics.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { FormsModule } from '@angular/forms';
import { ExportDropdownComponent, ExportFormat } from '../../shared/components/export-dropdown/export-dropdown.component';
import { ExportService } from '../../shared/services/export.service';
import { MatDialog } from '@angular/material/dialog';
import { SortDialogComponent } from '../../shared/components/matdialogs/sortdialog.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-employee-analytics',
  standalone: true,
  imports: [CommonModule, NgxSkeletonLoaderModule, FormsModule, ExportDropdownComponent, MatTooltipModule],
  templateUrl: './employee-analytics.component.html',
  styleUrl: './employee-analytics.component.scss'
})
export class EmployeeAnalyticsComponent implements OnInit {
  activeTab: string = 'members';
  individualProgress: any[] = [];
  isLoading: boolean = false;
  lastUpdate: Date | null = null;
  openUserTabs: { userId: string, fullName: string, details: any, isLoading: boolean, lastUpdate: Date | null }[] = [];

  // Filter/search additions
  isFilterCardVisible = false;
  searchTerm: string = '';
  filters: any = {
    status: '',
    sortBy: '',
    sortOrder: 'asc',
    page: 1,
    limit: 20,
    lastActiveFrom: '',
    lastActiveTo: '',
    minQuizScore: null,
    maxQuizScore: null,
    minHours: null,
    maxHours: null,
  };

  constructor(
    private analyticsService: AnalyticsService,
    private exportService: ExportService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadMainTable();
  }

  loadMainTable(filters: any = this.filters, search: string = this.searchTerm) {
    this.isLoading = true;
    this.analyticsService.getIndividualProgressWithFilters(filters, search).subscribe({
      next: (data: any) => {
        this.individualProgress = data?.payload?.users || [];
        this.isLoading = false;
        this.lastUpdate = new Date();
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error fetching individual progress:', err);
      }
    });
  }

  refreshPage() {
    this.loadMainTable(this.filters, this.searchTerm);
  }

  applyFilters() {
    this.isFilterCardVisible = false;
    this.loadMainTable(this.filters, this.searchTerm);
  }

  onSearchChange() {
    this.loadMainTable(this.filters, this.searchTerm);
  }

  toggleFilterCard(event: MouseEvent) {
    event.stopPropagation();
    this.isFilterCardVisible = !this.isFilterCardVisible;
  }

  handleExport(format: ExportFormat) {
    this.exportService.exportIndividualProgress(format.toLowerCase(), this.filters, this.searchTerm).subscribe({
      next: (response: any) => {
        this.exportService.downloadExportedFile(response, format, 'employee-analytics-export');
      },
      error: (err) => {
        console.error('Error exporting data:', err);
      }
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const filterCard = document.getElementById('filterCard');
    const addFiltersBtn = target.closest('.add-filters-btn');
    if (filterCard && !filterCard.contains(target) && !addFiltersBtn) {
      this.isFilterCardVisible = false;
    }
  }

  switchTab(tab: string) {
    this.activeTab = tab;
  }

  onOpenUserTab(user: any) {
    // Check if already open
    if (this.openUserTabs.find(tab => tab.userId === user.userId)) {
      this.activeTab = user.userId;
      return;
    }
    const tab = { userId: user.userId, fullName: user.fullName, details: null, isLoading: true, lastUpdate: null };
    this.openUserTabs.push(tab);
    this.activeTab = user.userId;
    this.analyticsService.getIndividualUserProgress(user.userId).subscribe({
      next: (details) => {
        tab.details = details;
        tab.isLoading = false;
        tab.lastUpdate = new Date();
      },
      error: (err) => {
        tab.isLoading = false;
        console.error('Error fetching user details:', err);
      }
    });
  }

  closeUserTab(userId: string) {
    this.openUserTabs = this.openUserTabs.filter(tab => tab.userId !== userId);
    // If the closed tab was active, switch to 'members'
    if (this.activeTab === userId) {
      this.activeTab = 'members';
    }
  }

  get activeUserTab() {
    return this.openUserTabs.find(tab => tab.userId === this.activeTab);
  }

  resetFilters() {
    this.filters = {
      status: '',
      sortBy: '',
      sortOrder: 'asc',
      page: 1,
      limit: 20,
      lastActiveFrom: '',
      lastActiveTo: '',
      minQuizScore: null,
      maxQuizScore: null,
      minHours: null,
      maxHours: null,
    };
    this.searchTerm = '';
    this.isFilterCardVisible = false;
    this.loadMainTable(this.filters, this.searchTerm);
  }

  openSortDialog(event: MouseEvent) {
    const buttonRect = (event.target as HTMLElement).getBoundingClientRect();
    const dialogRef = this.dialog.open(SortDialogComponent, {
      width: '220px',
      panelClass: 'sort-dialog-panel',
      position: {
        top: `${buttonRect.bottom + window.scrollY + 10}px`,
        left: `${buttonRect.left + window.scrollX - 200}px`
      }
    });

    dialogRef.afterClosed().subscribe((result: 'asc' | 'desc' | undefined) => {
      if (result) {
        this.filters.sortOrder = result;
        this.loadMainTable(this.filters, this.searchTerm);
      }
    });
  }
}

