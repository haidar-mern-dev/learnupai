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
import { ActivatedRoute, Router } from '@angular/router';
import { UtilityService } from '../../shared/non-http/utility.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { lastValueFrom, Subject } from 'rxjs';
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
import { CommonsnackbarComponent } from '../../shared/components/toastr/commonsnackbar/commonsnackbar.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { QuizdialogComponent } from '../../shared/components/matdialogs/quizdialog/quizdialog.component';
import { NgxEditorComponent, NgxEditorMenuComponent, Editor } from 'ngx-editor';
import { FormsModule } from '@angular/forms';
import { FeedbackdialogComponent } from '../../shared/components/matdialogs/feedbackdialog/feedbackdialog.component';

@Component({
  selector: 'app-extraction',
  imports: [
    DatePipe,
    NgxSkeletonLoaderModule,
    NgClass,
    OpenlinkinnewtabDirective,
    MatTooltipModule,
    NgxEditorComponent,
    NgxEditorMenuComponent,
    FormsModule,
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
  private location = inject(Location);
  public dialog = inject(MatDialog);
  public isQuizRequired = false;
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
  currentVolume: number = 1;
  allowedSpeeds: number[] = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5];
  currentSpeed: number = 1;
  public route;
  public lpContentId = null;
  public sourceContentEditor: Editor;
  public sourceContentForEditor = '';
  public isSourceContentEditorOpen = false;
  public aiContentUpdateInProgress = false;
  public summaryContentEditor: Editor;
  public summaryContentForEditor = '';
  public isSummaryContentEditorOpen = false;
  public isSummaryEnabled = true;

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    const targetElement = event.target as HTMLAnchorElement;
    this.parentClickEvent.next(event);
    if (targetElement.host !== window.location.host) {
      targetElement.setAttribute('target', '_blank');
    }
  }

  constructor(
    private highlights: HighlightService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.sourceContentEditor = new Editor();
      this.summaryContentEditor = new Editor();
      this.isBrowser = true;
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.activatedRoute.queryParams.subscribe((queryParams) => {
        this.route = queryParams;
        if (queryParams['learningplanid']) {
          this.learningPlanIdForContentProgress = queryParams['learningplanid'];
        }
        if (queryParams['lpId']) {
          this.learningPlanId = queryParams['lpId'];
        }
        if (queryParams['lpContentId']) {
          this.lpContentId = queryParams['lpContentId'];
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
      this.utilitySVC.commandActionKey.next('extract');
      this.commandActions();
    }
  }

  commandActions() {
    this.utilitySVC.commandAction.subscribe((res) => {
      if (res === 'extractf' && !this.isSummaryFullscreen) {
        this.isExtractionFullscreen = !this.isExtractionFullscreen;
      }
      if (res === 'summaryf' && !this.isExtractionFullscreen) {
        this.isSummaryFullscreen = !this.isSummaryFullscreen;
      }
      if (res === 'share') {
        this.copyToClipboard();
        this.utilitySVC.commandAction.next(null);
      }
      if (res === 'binbox') {
        this.onBackToInbox();
        this.utilitySVC.commandAction.next(null);
      }
      if (res === 'paudio') {
        if (this.summaryContentAudioPlaying) {
          this.onSummaryContentPaused();
          this.summaryContentAudioElement.nativeElement.pause();
        } else if (this.summaryContentAudioElement) {
          this.onSummaryContentPlaying();
          this.summaryContentAudioElement.nativeElement.play();
        }
      }
      if (res === 'paudioc') {
        if (this.extractedContentAudioPlaying) {
          this.onExtractedContentPaused();
          this.extractedContentAudioElement.nativeElement.pause();
        } else if (this.extractedContentAudioElement) {
          this.onExtractedContentPlaying();
          this.extractedContentAudioElement.nativeElement.play();
        }
      }
      if (res === 'moveToInbox') {
        // this.onSaveContentToLibrary('INBOX')
        // this.utilitySVC.commandAction.next(null);
      }
      if (res === 'oaudio') {
        if (this.receivedContent?.web_content_type !== 'X_THREAD') {
          this.onListentContent('summary');
        }
      }
      if (res === 'oaudioc') {
        if (this.receivedContent?.web_content_type !== 'X_THREAD') {
          this.onListentContent('extracted');
        }
      }
      if (res === 'archive') {
        // this.onOpenArchiveConfirmationDialog();
      }
      if (res === 'library') {
        // this.onSaveContentToLibrary()
        this.utilitySVC.commandAction.next(null);
      }
      if (res === 'nexta') {
        // this.onNextContent(false);
        // this.utilitySVC.aiClose.next('close');
      }
      if (res === 'preva') {
        // this.onPreviousContent();
        // this.utilitySVC.aiClose.next('close');
      }
      if (this.summaryContentAudioElement) {
        if (res === 'voli') {
          this.increaseV();
        }
        if (res === 'vold') {
          this.decreaseV();
        }
        if (res === 'speedi') {
          this.increaseSpeed();
        }
        if (res === 'speedd') {
          this.decreaseSpeed();
        }
      }
      if (res === 'edit_title') {
        // this.editTitleCommand();
        this.utilitySVC.commandAction.next(null);
      }
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo(0, 0);
      }
    });
  }

  onBackToInbox() {
    if (sessionStorage.getItem('isBackToListingEnabled') === 'true') {
      this.router.navigate(['/inbox']);
    } else {
      if (sessionStorage.getItem('activeListingDirectory') === 'library') {
        this.router.navigate(['/library']);
      } else {
        this.router.navigate(['/inbox']);
      }
    }
    this.utilitySVC.commandAction.next(null);
  }

  increaseV() {
    if (this.currentVolume < 1) {
      this.currentVolume = Math.min(1, this.currentVolume + 0.1);
      if (this.summaryContentAudioElement) {
        this.summaryContentAudioElement.nativeElement.volume =
          this.currentVolume;
      } else if (this.extractedContentAudioElement) {
        this.extractedContentAudioElement.nativeElement.volume =
          this.currentVolume;
      }
    }
  }

  decreaseV() {
    if (this.currentVolume > 0) {
      this.currentVolume = Math.max(0, this.currentVolume - 0.1);
      if (this.summaryContentAudioElement) {
        this.summaryContentAudioElement.nativeElement.volume =
          this.currentVolume;
      } else if (this.extractedContentAudioElement) {
        this.extractedContentAudioElement.nativeElement.volume =
          this.currentVolume;
      }
    }
  }

  increaseSpeed() {
    const currentIndex = this.allowedSpeeds.indexOf(this.currentSpeed);
    if (currentIndex < this.allowedSpeeds.length - 1) {
      this.currentSpeed = this.allowedSpeeds[currentIndex + 1];
      if (this.summaryContentAudioElement) {
        this.summaryContentAudioElement.nativeElement.playbackRate =
          this.currentSpeed;
      } else if (this.extractedContentAudioElement) {
        this.extractedContentAudioElement.nativeElement.playbackRate =
          this.currentSpeed;
      }
    }
  }

  decreaseSpeed() {
    const currentIndex = this.allowedSpeeds.indexOf(this.currentSpeed);
    if (currentIndex > 0) {
      this.currentSpeed = this.allowedSpeeds[currentIndex - 1];
      if (this.summaryContentAudioElement) {
        this.summaryContentAudioElement.nativeElement.playbackRate =
          this.currentSpeed;
      } else if (this.extractedContentAudioElement) {
        this.extractedContentAudioElement.nativeElement.playbackRate =
          this.currentSpeed;
      }
    }
  }

  copyToClipboard() {
    // Check if the Clipboard API is supported
    // if (!this.activeListingDirectory) {
    //   this.activeListingDirectory = sessionStorage.getItem(
    //     'activeListingDirectory'
    //   );
    // }
    let text = `${
      window.location.href
    }?triggerFrom=${'this.activeListingDirectory'}`;
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(text)
        .then(() => {})
        .catch((err) => {
          console.error('Unable to copy text to clipboard', err);
        });
    } else {
      // Fallback for browsers that don't support the Clipboard API
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    this.snackBar.openFromComponent(CommonsnackbarComponent, {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      data: {
        message: 'Public shareable LearnLater URL copied',
        type: 'info',
      },
      panelClass: 'll-snackbar',
    });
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
            this.isSummaryAudioGenAPILoading = false;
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
        next: async (res: any) => {
          let { payload } = res;
          const pay = {
            userId: res.payload.updatedBy,
            contentId: res.payload.id,
          };
          this.sourceContentForEditor = res['payload']['sourceContent'];
          this.summaryContentForEditor = res['payload']['summary'];
          if (this.learningPlanIdForContentProgress !== null) {
            this.receivedContent = payload['content'];
            this.isQuizRequired = payload['isQuizRequired'];
            this.isSummaryEnabled = payload['isSummaryEnabled'];
            // this.loadHighlights(pay);
            sessionStorage.setItem(
              'activeContentId',
              this.receivedContent['id']
            );
          } else {
            this.receivedContent = payload;
            // this.loadHighlights(pay);
            sessionStorage.setItem(
              'activeContentId',
              this.receivedContent['id']
            );
          }
          if (
            !this.route['learningplanid'] &&
            this.currentUser.payload.user.role !== 'SUPER_ADMIN'
          ) {
            this.receivedContent.highlights = await this.loadHighlights(pay);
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

  async loadHighlights(pay: any): Promise<any> {
    try {
      const highlight = await lastValueFrom(
        this.highlights.getAllcontenthighlight(pay)
      );
      return highlight['payload'];
    } catch (error) {
      console.error('Error loading highlights:', error);
      return null;
    }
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
      contentIds: [this.receivedContent['id']],
      isApproved: type,
    };
    this.learningPlanSVC.onApproveRejectLearningPlanContent(payload).subscribe({
      next: (res) => {
        this.location.back();
      },
    });
  }

  onRejectReplaceLearningPlanContent() {
    let payload = {
      learningPlanContentId: this.lpContentId,
    };
    this.learningPlanSVC.onRejectReplaceLearningPlanContent(payload).subscribe({
      next: (res) => {
        const queryParams = this.activatedRoute.snapshot.queryParams;
        const receivedTitle = res['payload']['title']
          .toLowerCase()
          .replaceAll(' ', '-')
          .replace(/[^\w\-]/g, '');
        this.router.navigate(
          ['/content', res['payload']['referenceId'], receivedTitle],
          {
            queryParams: queryParams,
            replaceUrl: true,
          }
        );
      },
    });
  }

  onOpenQuizDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'quiz-dialog';
    dialogConfig.data = {
      contentId: this.receivedContent['id'],
    };
    const dialogRef = this.dialog.open(QuizdialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((status) => {
      if (status) {
        this.snackBar.openFromComponent(CommonsnackbarComponent, {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          data: {
            message:
              'You have passed the quiz, please proceed to the next content',
            type: 'success',
          },
          panelClass: 'll-snackbar',
        });
        this.onGetExtractedContent(this.referenceId);
      }
    });
  }

  onEditSourceContent() {
    this.isSourceContentEditorOpen = true;
  }

  onEditSummaryContent() {
    this.isSummaryContentEditorOpen = true;
  }

  onUpdateLPAIContent(type: string) {
    this.aiContentUpdateInProgress = true;
    let payload = {
      contentId: this.receivedContent['id'],
    };
    if (type === 'source') {
      payload['sourceContent'] = this.sourceContentForEditor;
      payload['summary'] = null;
    } else {
      payload['sourceContent'] = null;
      payload['summary'] = this.summaryContentForEditor;
    }
    this.learningPlanSVC.onUpdateLPAIContent(payload).subscribe({
      next: (res) => {
        window.location.reload();
      },
    });
  }

  onOpenFeedbackDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'content-feedback-lp-dialog';
    dialogConfig.data = {
      contentId: this.receivedContent['id'],
    };
    const dialogRef = this.dialog.open(FeedbackdialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload) {
        this.snackBar.openFromComponent(CommonsnackbarComponent, {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          data: {
            message: 'Feedback submitted successfully!',
            type: 'success',
          },
          panelClass: 'll-snackbar',
        });
        this.receivedContent = null;
        this.onGetExtractedContent(this.referenceId);
      }
    });
  }

  ngOnDestroy(): void {
    this.sourceContentEditor.destroy();
    this.firebaseSVC.unsubscribeFromData(
      `users/${this.currentUser.payload.user.id}/contents/${this.receivedContent['id']}`
    );
  }
}
