import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ContentService {
  private httpClient = inject(HttpClient);

  constructor() {}

  onExtractContent(payload: object) {
    return this.httpClient.patch('api/content/parse', payload);
  }
}
