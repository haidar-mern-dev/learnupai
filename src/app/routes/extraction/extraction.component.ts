import {
  Component,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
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
import { FirebaseService } from '../../shared/http/firebase.service';
import { UserInfo } from '../../shared/models/userinfo';
import { UsertokenService } from '../../shared/http/usertoken.service';
import {
  DomSanitizer,
  SafeHtml,
  SafeResourceUrl,
} from '@angular/platform-browser';
import { OpenlinkinnewtabDirective } from '../../shared/directives/openlinkinnewtab.directive';
import { LearningplanService } from '../../shared/http/learningplan.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { QuizdialogComponent } from '../../shared/components/matdialogs/quizdialog/quizdialog.component';

@Component({
  selector: 'app-extraction',
  imports: [
    DatePipe,
    NgxSkeletonLoaderModule,
    NgClass,
    OpenlinkinnewtabDirective,
    MatTooltipModule,
  ],
  templateUrl: './extraction.component.html',
  styleUrl: './extraction.component.scss',
})
export class ExtractionComponent implements OnInit, OnDestroy {
  private contentSVC = inject(ContentService);
  private platformId = inject(PLATFORM_ID);
  private activatedRoute = inject(ActivatedRoute);
  public utilitySVC = inject(UtilityService);
  private firebaseSVC = inject(FirebaseService);
  public currentUser: UserInfo;
  private userTokenSVC = inject(UsertokenService);
  private sanitizer = inject(DomSanitizer);
  private learningPlanSVC = inject(LearningplanService);
  private location = inject(Location);
  public dialog = inject(MatDialog);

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
  public canShowExtractedContentAudioPlayer = false;
  public extractedContentAudioPlaying = false;
  public extractedContentAudioUrl = null;
  public isExtractedContentAudioLoaded = false;
  public isExtractedAudioGenAPILoading = false;
  @ViewChild('extractedContentAudioElement')
  extractedContentAudioElement: ElementRef<HTMLAudioElement>;
  public isSummaryAudioGenAPILoading = false;
  public summaryContentAudioUrl = null;
  public canShowSummaryContentAudioPlayer = false;
  @ViewChild('summaryContentAudioElement')
  summaryContentAudioElement: ElementRef<HTMLAudioElement>;
  public summaryContentAudioPlaying = false;
  public isSummaryContentAudioLoaded = false;

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    const targetElement = event.target as HTMLAnchorElement;
    if (targetElement.host !== window.location.host) {
      targetElement.setAttribute('target', '_blank');
    }
  }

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

  onListentContent(type: string) {
    let payload = {
      contentId: this.receivedContent['id'],
      overwrite: false,
    };
    if (type === 'extracted') {
      payload['type'] = 'audio##sourceContent';
      this.isExtractedAudioGenAPILoading = true;
      const sourceAudioItem = this.receivedContent['artifact'].hasOwnProperty(
        'audio##sourceContent'
      );
      if (!sourceAudioItem) {
        this.contentSVC.onListentContent(payload).subscribe({
          next: (res) => {
            this.extractedContentAudioUrl = res['payload'];
            this.canShowExtractedContentAudioPlayer = true;
            this.isExtractedAudioGenAPILoading = false;
          },
          error: () => {
            this.isExtractedAudioGenAPILoading = false;
          },
        });
      } else {
        this.isExtractedAudioGenAPILoading = false;
        this.extractedContentAudioUrl =
          this.receivedContent['artifact']['audio##sourceContent'];
        this.canShowExtractedContentAudioPlayer = true;
      }
    } else {
      payload['type'] = 'audio##summary';
      this.isSummaryAudioGenAPILoading = true;
      const sourceAudioItem =
        this.receivedContent['artifact'].hasOwnProperty('audio##summary');
      if (!sourceAudioItem) {
        this.contentSVC.onListentContent(payload).subscribe({
          next: (res) => {
            this.summaryContentAudioUrl = res['payload'];
            this.canShowSummaryContentAudioPlayer = true;
            this.isSummaryAudioGenAPILoading = false;
          },
          error: () => {
            this.isExtractedAudioGenAPILoading = false;
          },
        });
      } else {
        this.summaryContentAudioUrl =
          this.receivedContent['artifact']['audio##summary'];
        this.canShowSummaryContentAudioPlayer = true;
        this.isSummaryAudioGenAPILoading = false;
      }
    }
  }

  extractedContentAudioLoaded() {
    this.isExtractedContentAudioLoaded = true;
    if (this.isExtractedContentAudioLoaded) {
      this.extractedContentAudioElement.nativeElement.play();
      this.extractedContentAudioPlaying = true;
    }
  }

  onPlayPauseExtractedAudioContent() {
    if (this.extractedContentAudioPlaying) {
      this.extractedContentAudioElement.nativeElement.pause();
      this.extractedContentAudioPlaying = false;
    } else {
      this.extractedContentAudioElement.nativeElement.play();
      this.extractedContentAudioPlaying = true;
    }
  }

  onExtractedContentPlaying() {
    this.extractedContentAudioPlaying = true;
  }

  onExtractedContentPaused() {
    this.extractedContentAudioPlaying = false;
  }

  onCloseExtractedContentAudioPlayer() {
    this.canShowExtractedContentAudioPlayer = false;
    this.extractedContentAudioPlaying = false;
    this.extractedContentAudioUrl = null;
    this.isExtractedContentAudioLoaded = false;
  }

  summaryContentAudioLoaded() {
    this.isSummaryContentAudioLoaded = true;
    if (this.isSummaryContentAudioLoaded) {
      this.summaryContentAudioElement.nativeElement.play();
      this.summaryContentAudioPlaying = true;
    }
  }

  onSummaryContentPlaying() {
    this.summaryContentAudioPlaying = true;
  }

  onSummaryContentPaused() {
    this.summaryContentAudioPlaying = false;
  }

  onCloseSummaryContentAudioPlayer() {
    this.canShowSummaryContentAudioPlayer = false;
    this.summaryContentAudioPlaying = false;
    this.summaryContentAudioUrl = null;
    this.isSummaryContentAudioLoaded = false;
  }

  onPlayPauseSummaryAudioContent() {
    if (this.summaryContentAudioPlaying) {
      this.summaryContentAudioElement.nativeElement.pause();
      this.summaryContentAudioPlaying = false;
    } else {
      this.summaryContentAudioElement.nativeElement.play();
      this.summaryContentAudioPlaying = true;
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

  onGenerateQuiz() {
    let payload = {
      contentId: this.receivedContent['id'],
    };
    this.learningPlanSVC.onGenerateQuiz(payload).subscribe({
      next: (res) => {
        console.log(res);
      },
    });
  }

  onOpenQuizDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'quiz-dialog';
    // if (data !== null) {
    //   dialogConfig.data = data;
    // }
    this.onGenerateQuiz();
    const dialogRef = this.dialog.open(QuizdialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((status) => {});
  }

  ngOnDestroy(): void {
    this.firebaseSVC.unsubscribeFromData(
      `users/${this.currentUser.payload.user.id}/contents/${this.receivedContent['id']}`
    );
  }
}
