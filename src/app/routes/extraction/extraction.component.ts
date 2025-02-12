import {
  Component,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { ContentService } from '../../shared/http/content.service';
import {
  DatePipe,
  isPlatformBrowser,
  Location,
  NgClass,
} from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { UtilityService } from '../../shared/non-http/utility.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { HighlightsComponent } from '../../shared/components/highlights/highlights.component';
import { Subject } from 'rxjs';
import { HighlightService } from '../../shared/services/highlight.service';
import { UsertokenService } from '../../shared/http/usertoken.service';
import { UserInfo } from '../../shared/models/userinfo';
import { FirebaseService } from '../../shared/http/firebase.service';
import {
  DomSanitizer,
  SafeHtml,
  SafeResourceUrl,
} from '@angular/platform-browser';
import { OpenlinkinnewtabDirective } from '../../shared/directives/openlinkinnewtab.directive';
import { LearningplanService } from '../../shared/http/learningplan.service';

@Component({
  selector: 'app-extraction',
  imports: [
    DatePipe,
    NgxSkeletonLoaderModule,
    NgClass,
    OpenlinkinnewtabDirective,
    HighlightsComponent
  ],
  templateUrl: './extraction.component.html',
  styleUrl: './extraction.component.scss',
})
export class ExtractionComponent implements OnInit, OnDestroy {
  private contentSVC = inject(ContentService);
  private platformId = inject(PLATFORM_ID);
  private activatedRoute = inject(ActivatedRoute);
  public utilitySVC = inject(UtilityService);
  parentClickEvent: Subject<any> = new Subject<any>();
  private firebaseSVC = inject(FirebaseService);
  public currentUser: UserInfo;
  private userTokenSVC = inject(UsertokenService);
  private sanitizer = inject(DomSanitizer);
  private learningPlanSVC = inject(LearningplanService);
  public referenceId = null;
  public receivedContent = null;
  public isExtractionFullscreen = false;
  public isSummaryFullscreen = false;
  public firebaseSummaryData: any;
  public sanitizedIframeUrl: SafeResourceUrl;
  public isBrowser = false;
  public twitterEmbedHTML: SafeHtml;
  public approvalType = 'AUTO';
  public isApproved = false;
  public learningPlanId = null;
  public learningPlanIdForContentProgress = null;

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    const targetElement = event.target as HTMLAnchorElement;
    this.parentClickEvent.next(event)
    if (targetElement.host !== window.location.host) {
      targetElement.setAttribute('target', '_blank');
    }
  }

  constructor(
    private highlights: HighlightService,
    private location: Location
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isBrowser = true;
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.activatedRoute.queryParams.subscribe((queryParams) => {
        if (queryParams['learningplanid']) {
          this.learningPlanIdForContentProgress = queryParams['learningplanid'];
        }
        if (queryParams['lpId']) {
          this.learningPlanId = queryParams['lpId'];
        }
        if (queryParams['approvalType']) {
          this.approvalType = queryParams['approvalType'];
        }
        if (queryParams['isApproved']) {
          this.isApproved = JSON.parse(queryParams['isApproved']);
        }
      });
      this.activatedRoute.params.subscribe((params) => {
        this.referenceId = params['id'];
        this.onGetExtractedContent(this.referenceId);
      });
    }
  }

  onGetExtractedContent(refId: string) {
    this.contentSVC
      .onGetExtractedContent(refId, this.learningPlanIdForContentProgress)
      .subscribe({
        next: (res: any) => {
          let { payload } = res;
          if (this.learningPlanIdForContentProgress !== null) {
            this.receivedContent = payload['content'];
          } else {
            this.receivedContent = payload;
          }
          switch (this.receivedContent.kind) {
            case 'YOUTUBE_VIDEO':
              this.sanitizedIframeUrl =
                this.sanitizer.bypassSecurityTrustResourceUrl(
                  'https://www.youtube.com/embed/' +
                    this.receivedContent.additionalInfo.videoId
                );
              break;
            case 'X_THREAD':
              this.twitterEmbedHTML = this.sanitizer.bypassSecurityTrustHtml(
                this.receivedContent['additionalInfo']['oEmbed']['html']
              );
              setTimeout(() => {
                this.loadTwitterWidgets();
              }, 500);
              return;
            default:
              break;
          }
          if (!this.receivedContent.summary) {
            this.onGetStatusofSummaryGeneration();
          }
        },
      });
  }

  retrivedContentDataF = (event) => {
    this.receivedContent = event;
  };

  truncateHtml(html: string, maxLength: number): string {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    let charCount = 0;
    const truncateNodes = (node: Node): boolean => {
      if (node.nodeType === Node.TEXT_NODE) {
        const nodeText = node.nodeValue || '';
        if (charCount + nodeText.length > maxLength) {
          const remaining = maxLength - charCount;
          node.nodeValue = nodeText.substring(0, remaining) + '...';
          return true; // Stop further traversal
        } else {
          charCount += nodeText.length;
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        for (const child of Array.from(node.childNodes)) {
          if (truncateNodes(child)) {
            // Remove remaining siblings if truncation happens
            while (child.nextSibling) {
              child.parentNode!.removeChild(child.nextSibling);
            }
            return true;
          }
        }
      }
      return false;
    };
    truncateNodes(tempDiv);
    return tempDiv.innerHTML;
  }

  onExitFullScreenExtractedSummaryContents() {
    this.isExtractionFullscreen = false;
    this.isSummaryFullscreen = false;
  }

  onGetStatusofSummaryGeneration() {
    this.firebaseSVC.data$.subscribe((updatedData) => {
      this.firebaseSummaryData = updatedData;
      if (
        this.firebaseSummaryData &&
        this.firebaseSummaryData.value &&
        this.firebaseSummaryData.value.event_type === 'summary_generated'
      ) {
        this.onGetExtractedContent(this.referenceId);
      }
    });
    this.firebaseSVC.subscribeToData(
      `users/${this.currentUser.payload.user.id}/contents/${this.receivedContent['id']}`
    );
  }

  loadTwitterWidgets() {
    const script = document.createElement('script');
    script.src = 'https://platform.twitter.com/widgets.js';
    script.async = true;
    document.body.appendChild(script);
  }

  onApproveRejectLearningPlanContent(type: boolean) {
    let payload = {
      learningPlanId: this.learningPlanId,
      contentId: this.receivedContent['id'],
      isApproved: type,
    };
    this.learningPlanSVC.onApproveRejectLearningPlanContent(payload).subscribe({
      next: (res) => {
        this.location.back();
      },
    });
  }

  ngOnDestroy(): void {
    this.firebaseSVC.unsubscribeFromData(
      `users/${this.currentUser.payload.user.id}/contents/${this.receivedContent['id']}`
    );
  }
}
