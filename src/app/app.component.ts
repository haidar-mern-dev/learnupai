import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { LlheaderComponent } from './shared/components/llheader/llheader.component';
import { Router, RouterOutlet } from '@angular/router';
import { CommonModule, isPlatformBrowser, Location } from '@angular/common';
import { UsertokenService } from './shared/http/usertoken.service';
import { UserInfo } from './shared/models/userinfo';
import { CommandsComponent } from './shared/components/commands/commands.component';
import { AibotComponent } from './shared/components/aibot/aibot.component';
@Component({
  selector: 'app-root',
  imports: [LlheaderComponent, RouterOutlet, CommonModule, CommandsComponent,AibotComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  public location = inject(Location);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);

  public currentUser: UserInfo;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
        // if (this.currentUser !== null) {
        //   switch (this.currentUser['payload']['user']['role']) {
        //     case 'SUPER_ADMIN':
        //       this.router.navigate(['manage-organisation/list']);
        //       break;
        //     case 'ACCOUNT_OWNER':
        //       this.router.navigate(['manage-organisation/teams']);
        //       break;
        //     case 'EMPLOYEE':
        //       this.router.navigate(['inbox']);
        //       break;
        //     default:
        //       break;
        //   }
        // }
      });
    }
  }
}
