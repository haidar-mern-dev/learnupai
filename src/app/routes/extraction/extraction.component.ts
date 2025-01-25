import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ContentService } from '../../shared/http/content.service';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { UtilityService } from '../../shared/non-http/utility.service';

@Component({
  selector: 'app-extraction',
  imports: [DatePipe],
  templateUrl: './extraction.component.html',
  styleUrl: './extraction.component.scss',
})
export class ExtractionComponent implements OnInit {
  private contentSVC = inject(ContentService);
  private platformId = inject(PLATFORM_ID);
  private activatedRoute = inject(ActivatedRoute);
  public utilitySVC = inject(UtilityService);

  public referenceId = null;
  public receivedContent = null;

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
      },
    });
  }
}
