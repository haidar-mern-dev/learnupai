import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { LlheaderComponent } from './shared/components/llheader/llheader.component';
import { RouterOutlet } from '@angular/router';
import { isPlatformBrowser, Location } from '@angular/common';
import { UsertokenService } from './shared/http/usertoken.service';
import { UserInfo } from './shared/models/userinfo';
@Component({
  selector: 'app-root',
  imports: [LlheaderComponent, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  public location = inject(Location);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);

  public currentUser: UserInfo;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
        console.log(this.currentUser);
      });
    }
  }
}
