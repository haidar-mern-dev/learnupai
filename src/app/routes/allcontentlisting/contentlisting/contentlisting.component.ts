import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  Input,
  OnInit,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { CommonsnackbarComponent } from '../../../shared/components/toastr/commonsnackbar/commonsnackbar.component';
import { ContentService } from '../../../shared/http/content.service';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { UtilityService } from '../../../shared/non-http/utility.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ShortcutComponent } from '../../../shared/components/shortcut/shortcut.component';
import { MatDialog } from '@angular/material/dialog';
import { LearningplanService } from '../../../shared/http/learningplan.service';

@Component({
  selector: 'app-contentlisting',
  imports: [RouterLink, ReactiveFormsModule, DatePipe, NgxSkeletonLoaderModule],
  templateUrl: './contentlisting.component.html',
  styleUrl: './contentlisting.component.scss',
})
export class ContentlistingComponent implements OnInit, AfterViewInit {
  private snackBar = inject(MatSnackBar);
  private contentSVC = inject(ContentService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  public utilitySVC = inject(UtilityService);
  private dialog = inject(MatDialog);
  private learningPlanSVC = inject(LearningplanService);

  @Input() triggerFrom = null;
  public isHovered: boolean = false;
  public platform = 'windows';
  public urlForm = new FormGroup({
    url: new FormControl(null, Validators.required),
  });
  public listingPayload = {
    searchKey: null,
    offset: 0,
    pageSize: 20,
  };
  public totalRows = 0;
  public allListingData = [];
  public isContentListLoading = true;
  public isExtractionInProgress = false;
  @ViewChild('scrollAnchor', { static: false }) scrollAnchor!: ElementRef;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.platform = navigator?.userAgent?.toLowerCase()?.includes('mac')
        ? 'mac'
        : 'windows';
      if (this.triggerFrom !== 'notepad') {
        this.onGetContentListing();
      } else {
        this.getNotebook();
      }
      this.utilitySVC.commandAction.subscribe(async (res) => {
        if (res === 'pastec') {
          const clipboardData = await navigator.clipboard.readText();
          this.urlForm.get('url').setValue(clipboardData);
          this.utilitySVC.commandAction.next(null);
        }
      });
    }
  }

  getNotebook() {
    this.contentSVC.onGetNotepadList({ searchKey: null }).subscribe((res) => {
      this.allListingData = [...this.allListingData, ...res['payload']];
      this.isContentListLoading = false;
      console.log(this.allListingData);
    });
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.observeScroll();
    }
  }

  toggleHover(state: boolean) {
    this.isHovered = state;
  }

  onRouteToExtractionPage(data) {
    debugger;
    let receivedTitle = data['title']
      .toLowerCase()
      .replaceAll(' ', '-')
      .replace(/[^\w\-]/g, '');
    let receivedRefId =
      !data['learningPlanId'] || data['learningPlanId'] === null
        ? data['referenceId']
        : data['contentId'];
    let learningPlanId = data['learningPlanId'];
    if (this.triggerFrom !== 'notepad') {
      this.router.navigate([`/content/${receivedRefId}/${receivedTitle}`], {
        queryParams: {
          learningplanid: learningPlanId,
        },
      });
    } else {
      this.router.navigate([`/notepad/${receivedRefId}`]);
    }
  }

  openCommand() {
    this.dialog.open(ShortcutComponent, {
      width: '614px',
      height: '500px',
      panelClass: 'shortcutP',
      backdropClass: 'shortcutB',
    });
  }

  onNavigateToContentExtraction() {
    if (this.urlForm.valid) {
      this.isExtractionInProgress = true;
      let url = this.urlForm?.get('url').value;
      if (!url.includes('http:') && !url.includes('https:')) {
        url = 'http://' + url;
      }
      this.urlForm.reset();
      this.contentSVC.onExtractContent({ url }).subscribe({
        next: (res) => {
          this.isExtractionInProgress = false;
          this.onRouteToExtractionPage({
            title: res['payload']['title'],
            referenceId: res['payload']['referenceId'],
          });
        },
        error: (error) => (this.isExtractionInProgress = false),
      });
    } else {
      this.snackBar.openFromComponent(CommonsnackbarComponent, {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        data: {
          message:
            'Please provide a valid URL to start summarizing your content!',
          type: 'error',
        },
        panelClass: 'll-snackbar',
      });
    }
  }

  onGetContentListing() {
    this.isContentListLoading = true;
    this.contentSVC.onGetContentListing(this.listingPayload).subscribe({
      next: (res) => {
        this.totalRows = res['payload']['total_rows'];
        this.allListingData = [
          ...this.allListingData,
          ...res['payload']['rows'],
        ];
        this.isContentListLoading = false;
        this.listingPayload.offset =
          this.listingPayload.offset + this.listingPayload.pageSize;
      },
      error: (error) => (this.isContentListLoading = false),
    });
  }

  observeScroll() {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          !this.isContentListLoading &&
          this.allListingData.length < this.totalRows
        ) {
          this.onGetContentListing();
        }
      },
      { rootMargin: '100px' } // Load items a little before reaching the bottom
    );
    observer.observe(this.scrollAnchor.nativeElement);
  }

  onMarkAsDone(event: any, contentId: string) {
    event.stopPropagation();
    this.isContentListLoading = true;
    let payload = {
      contentId: contentId,
      progress: 100,
    };
    this.learningPlanSVC.onMarkAsDone(payload).subscribe({
      next: (res) => {
        this.totalRows = 0;
        this.allListingData = [];
        this.listingPayload = {
          searchKey: null,
          offset: 0,
          pageSize: 20,
        };
        this.onGetContentListing();
      },
    });
  }
}
