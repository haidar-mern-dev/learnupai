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
import { UserInfo } from '../../../models/userinfo';
import { UsertokenService } from '../../../http/usertoken.service';
import { Location, NgClass, isPlatformBrowser } from '@angular/common';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Subscription, filter } from 'rxjs';
import {
  NavigationEnd,
  Router,
  RouterLink,
  Event as NavigationEvent,
} from '@angular/router';
// import { BotService } from '../../../http/bot.service';
// import { MixpanelService } from '../../../mixpanel.service';
import { MarkdownComponent } from 'ngx-markdown';
// import { UtilityService } from '../../../utility.service';

@Component({
  selector: 'app-aiconversations',
  standalone: true,
  imports: [NgClass, MarkdownComponent, ReactiveFormsModule],
  templateUrl: './aiconversations.component.html',
  styleUrl: './aiconversations.component.scss',
})
export class AiconversationsComponent implements OnInit {
  public currentUser: any = null;
  @Input() aiConversationArray = [];
  public aiQueryForm: FormGroup;
  @ViewChild('AIBotScrollableArea') private AIBotScrollableArea: ElementRef;
  @ViewChildren('messageElement')
  private messageElements: QueryList<ElementRef>;
  public isQueryProcessing = false;
  public routerSubscription: Subscription;
  @Input() isFromExtractionPage = false;
  focusInput = false;

  constructor(
    private userTokenSVC: UsertokenService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router,
    // private botSVC: BotService,
    private location: Location,
    // private mixpanelSVC: MixpanelService,
    // private util: UtilityService
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.aiQueryForm = new FormGroup({
        query: new FormControl('', Validators.required),
      });
      this.routerSubscription = this.router.events
        .pipe(
          filter(
            (event: NavigationEvent): event is NavigationEnd =>
              event instanceof NavigationEnd
          )
        )
        .subscribe((event: NavigationEnd) => {
          this.aiConversationArray = [];
        });
    }
  }

  ngOnInit(): void {
    // this.botSVC.aiChats.subscribe((item) => {
    //   if (item) {
    //     this.aiConversationArray = item?.payload?.queries;
    //   }
    // });
    // this.util.commandAction.subscribe((res) => {
    //   if (res === 'aiopen') {
    //     setTimeout(() => {
    //       document.getElementById('autoInput').focus();
    //     }, 500);
    //   }
    // });
  }

  scrollToLatestChat(): void {
    try {
      const messageElements = this.messageElements.toArray();
      if (messageElements.length > 0) {
        const lastMessageElem =
          messageElements[messageElements.length - 1].nativeElement;
        const topPos = lastMessageElem.offsetTop;
        this.AIBotScrollableArea.nativeElement.scrollTo({
          top: topPos,
          behavior: 'smooth',
        });
      }
    } catch (err) {}
  }

  private scrollToLatestMessage() {
    setTimeout(() => {
      const lastMessageElement = this.messageElements.last.nativeElement;
      lastMessageElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  }

  onSendQueryToAI() {
    this.isQueryProcessing = true;
    let contentId = sessionStorage.getItem('activeContentId');
    let query;
    if (contentId !== null) {
      query = {
        ...this.aiQueryForm.value,
        content_id: contentId,
      };
    } else {
      query = {
        ...this.aiQueryForm.value,
        context: this.location.path().includes('/content/')
          ? document.querySelector('.received-content').textContent
          : null,
      };
    }
    this.aiConversationArray.push({
      author_type: 'USER',
      value: this.aiQueryForm?.get('query').value,
    });
    this.scrollToLatestMessage();
    this.aiQueryForm.patchValue({
      query: '',
    });
  //   this.botSVC
  //     .onSendQueryToAI(query, contentId === null ? false : true)
  //     .subscribe(
  //       (res) => {
  //         this.mixpanelSVC.trackEvent('learn_later_ai');
  //         this.aiConversationArray.push({
  //           author_type: 'BOT',
  //           value: res['payload']['response_text'],
  //         });
  //         this.scrollToLatestMessage();
  //         this.isQueryProcessing = false;
  //       },
  //       (error) => {
  //         this.isQueryProcessing = false;
  //       }
  //     );
  }
}
