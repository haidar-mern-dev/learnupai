import { Component, inject, Input, OnInit, PLATFORM_ID } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { CommonsnackbarComponent } from '../../../shared/components/toastr/commonsnackbar/commonsnackbar.component';
import { ContentService } from '../../../shared/http/content.service';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-contentlisting',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './contentlisting.component.html',
  styleUrl: './contentlisting.component.scss',
})
export class ContentlistingComponent implements OnInit {
  private snackBar = inject(MatSnackBar);
  private contentSVC = inject(ContentService);
  private platformId = inject(PLATFORM_ID);

  @Input() triggerFrom = null;
  isHovered: boolean = false;
  platform = 'windows';
  urlForm = new FormGroup({
    url: new FormControl(null, Validators.required),
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.platform = navigator?.userAgent?.toLowerCase()?.includes('mac')
        ? 'mac'
        : 'windows';
    }
  }

  toggleHover(state: boolean) {
    this.isHovered = state;
  }

  onNavigateToContentExtraction() {
    if (this.urlForm.valid) {
      let url = this.urlForm?.get('url').value;
      if (!url.includes('http:') && !url.includes('https:')) {
        url = 'http://' + url;
      }
      // sessionStorage.setItem('urlForExtraction', url);
      this.urlForm.reset();
      // this.router.navigate(['/content/preview/tempurl']);
      this.contentSVC.onExtractContent({ url }).subscribe({
        next: (res) => {
          console.log(res);
        },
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
}
