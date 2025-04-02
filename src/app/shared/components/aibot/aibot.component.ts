import {
  Component,
  ElementRef,
  Inject,
  Input,
  OnInit,
  PLATFORM_ID,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  Event as NavigationEvent,
} from '@angular/router';
import { UserInfo } from '../../models/userinfo';
import { UsertokenService } from '../../http/usertoken.service';
import { NgClass, isPlatformBrowser } from '@angular/common';
// import { UpgradeaccountpanelComponent } from '../../../routes/allcontentlisting/common/upgradeaccountpanel/upgradeaccountpanel.component';
import { AiconversationsComponent } from './aiconversations/aiconversations.component';
import { UtilityService } from '../../../shared/non-http/utility.service';

@Component({
  selector: 'app-aibot',
  standalone: true,
  imports: [
    RouterLink,
    NgClass,
    AiconversationsComponent,
  ],
  templateUrl: './aibot.component.html',
  styleUrl: './aibot.component.scss',
})
export class AibotComponent implements OnInit {
  public currentUser: UserInfo = null;
  public isShowChatBot = false;
  public isFullscreen = false;
  public canHideAAITriggerString = false;
  isShortCutVisible = true;

  constructor(
    private userTokenSVC: UsertokenService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private util: UtilityService
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
    }
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.canHideAAITriggerString = true;
      }, 3000);
    }
    this.util.commandAction.subscribe((res) => {
      if (res === 'aiopen' && !this.isShowChatBot) {
        this.onShowBot();
      }
    });
    this.util.aiClose.subscribe((res) => {
      if (this.isShowChatBot && res === 'close') {
        this.onCloseBot();
      }
    });
  }

  // ngAfterViewChecked(): void {
  //   this.scrollToLatestChat();
  // }

  onShowBot() {
    this.isShowChatBot = true;
  }

  onCloseBot() {
    this.isShowChatBot = false;
    this.isFullscreen = false;
    if (sessionStorage.getItem('isChatInitiatedFromListing') == 'true') {
      sessionStorage.removeItem('activeContentId');
      sessionStorage.removeItem('isChatInitiatedFromListing');
    }
  }
}
