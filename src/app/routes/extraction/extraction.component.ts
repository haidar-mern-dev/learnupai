import {
  Component,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { ContentService } from '../../shared/http/content.service';
import { DatePipe, isPlatformBrowser, NgClass } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { UtilityService } from '../../shared/non-http/utility.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { FirebaseService } from '../../shared/http/firebase.service';

@Component({
  selector: 'app-extraction',
  imports: [DatePipe, NgxSkeletonLoaderModule, NgClass],
  templateUrl: './extraction.component.html',
  styleUrl: './extraction.component.scss',
})
export class ExtractionComponent implements OnInit, OnDestroy {
  private contentSVC = inject(ContentService);
  private platformId = inject(PLATFORM_ID);
  private activatedRoute = inject(ActivatedRoute);
  public utilitySVC = inject(UtilityService);
  private firebaseSVC = inject(FirebaseService);

  public referenceId = null;
  public receivedContent = null;
  public isExtractionFullscreen = false;
  public isSummaryFullscreen = false;
  public firebaseSummaryData: any;

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    const targetElement = event.target as HTMLAnchorElement;
    if (targetElement.host !== window.location.host) {
      targetElement.setAttribute('target', '_blank');
    }
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.activatedRoute.params.subscribe((params) => {
        this.referenceId = params['id'];
        this.onGetExtractedContent(this.referenceId);
      });
    }
  }

  onGetExtractedContent(refId: string) {
    this.contentSVC.onGetExtractedContent(refId).subscribe({
      next: (res: any) => {
        let { payload } = res;
        this.receivedContent = payload;
        this.onGetStatusofSummaryGeneration();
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
      console.log(updatedData);
    });
    this.firebaseSVC.subscribeToData('users/679a3efd2bbbda5180c33f27');
  }

  ngOnDestroy(): void {
    this.firebaseSVC.unsubscribeFromData('users/679a3efd2bbbda5180c33f27');
  }
}
