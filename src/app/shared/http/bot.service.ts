import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BotService {
  public aiChats = new Subject<any>();
  constructor(private httpClient: HttpClient) {}

  onSendQueryToAI(query: object, isFromContent = false) {
    if (!isFromContent) {
      return this.httpClient.post('api/chat/query', query);
    } else {
      return this.httpClient.post('api/chat/contextual-query', query);
    }
  }

  onLoadChatFetch(content_id) {
    return this.httpClient.get(`api/chat/content_id/${content_id}`);
  }
}
