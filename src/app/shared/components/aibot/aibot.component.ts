import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AiconversationsComponent } from './aiconversations/aiconversations.component';

@Component({
  selector: 'app-aibot',
  imports: [CommonModule,AiconversationsComponent],
  templateUrl: './aibot.component.html',
  styleUrl: './aibot.component.scss'
})
export class AibotComponent implements OnInit {
  public currentUser: any = null;
  public isShowChatBot = false;
  public isFullscreen = false;
  public canHideAAITriggerString = false;
  isShortCutVisible = true;

  ngOnInit(): void {
    
  }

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
