import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { ROLES } from '../constants/roles';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { CapitalizePipe } from '../pipes/capitalize.pipe';

@Injectable({
  providedIn: 'root',
})
export class UtilityService {
  private capitalize: CapitalizePipe;
  public aiClose = new Subject<any>();
  public organisationDetailsSubject: BehaviorSubject<any>;
  public organisationDetails: Observable<any>;
  public retrivedContentData = new BehaviorSubject<any>(null);
  public commandActionKey = new BehaviorSubject<any>(null);
  public commandAction = new BehaviorSubject<any>(null);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      this.organisationDetailsSubject = new BehaviorSubject<any>(
        JSON.parse(localStorage.getItem('organisationDetails'))
      );
      this.organisationDetails = this.organisationDetailsSubject.asObservable();
      this.capitalize = new CapitalizePipe();
    }
  }

  getRoleLabel(value: string): string {
    const role = ROLES.find((role) => role.value === value);
    return role ? role.label : value;
  }

  onGetReadTime(wordsCount: number) {
    return Math.ceil(wordsCount / 200) + ' min' + (wordsCount > 1 ? 's' : '');
  }

  onGetFormattedContentType(type: string) {
    switch (type) {
      case 'ARTICLE':
        return 'Article';
      case 'YOUTUBE_VIDEO':
        return 'Youtube Video';
      case 'X_THREAD':
        return 'Twitter Thread';
      case 'LEARNUP_AI_GENERATED_CONTENT':
        return 'LearnUp AI Content';
      default:
        return 'Article';
    }
  }

  onGetFormattedContentTypeForLPChat(type: string) {
    switch (type) {
      case 'ARTICLE':
        return 'Articles';
      case 'PDF':
        return 'PDFs';
      case 'VIDEO':
        return 'Youtube Videos';
      case 'X_POST':
        return 'X Posts';
      case 'PODCAST':
        return 'Podcasts';
      case 'BLOG':
        return 'Blogs';
      case 'LEARNUP_AI_GENERATED_CONTENT':
        return 'LearnUp AI Generated Content';
      default:
        return this.capitalize.transform(type);
    }
  }

  onGetFormattedLPStatus(status: string) {
    switch (status) {
      case 'DRAFT':
        return 'Processing';
      case 'PENDING_APPROVAL':
        return 'Publish Pending';
      case 'APPROVED':
        return 'Active';
      case 'PAUSED':
        return 'Paused';
      case 'COMPLETED':
        return 'Completed';
      case 'OVERDUE':
        return 'Overdue';
      default:
        return 'Draft';
    }
  }

  onGetFormattedLPFrequency(frequency: string) {
    let selectedFreqForChat = null;
    switch (frequency) {
      case 'DAILY':
        selectedFreqForChat = 'Day';
        break;
      case 'WEEKLY':
        selectedFreqForChat = 'Week';
        break;
      case 'MONTHLY':
        selectedFreqForChat = 'Month';
        break;
      case 'QUARTERLY':
        selectedFreqForChat = 'Quater';
        break;
      default:
        selectedFreqForChat = 'Week';
        break;
    }
    return selectedFreqForChat;
  }

  onConvertToLowerCase(string: string) {
    return string.toLowerCase();
  }
}
