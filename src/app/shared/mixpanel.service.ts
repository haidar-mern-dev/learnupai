import { Injectable } from '@angular/core';
import mixpanel from 'mixpanel-browser';

@Injectable({
  providedIn: 'root',
})
export class MixpanelService {
  constructor() {}

  trackEvent(eventName: string, properties?: any): void {
    if (window.location.origin === 'https://learnlater.com') {
      mixpanel.track(eventName);
    }
  }

  identify(userId: string) {
    if (window.location.origin === 'https://learnlater.com') {
      mixpanel.identify(userId);
    }
  }

  peopleSet(properties: any) {
    if (window.location.origin === 'https://learnlater.com') {
      mixpanel.people.set(properties);
    }
  }
}
