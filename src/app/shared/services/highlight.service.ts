import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class HighlightService {
  constructor(private http: HttpClient) {}

  addHighlight(payload) {
    return this.http.post('api/content-highlight', payload);
  }

  updateHighlight(payload) {
    return this.http.patch('api/content-highlight', payload);
  }

  deleteHighlight(payload) {
    return this.http.post('api/content/delete-highlight', payload);
  }

  getAllcontenthighlight(payload) {
    return this.http.post('api/content-highlight/list', payload);
  }

  addComment(payload) {
    return this.http.post('api/content/highlight/note', payload);
  }

  fetchComment(note_id) {
    return this.http.get(`api/note-catalogue/${note_id}`)
  }

  deleteComment(payload) {
    return this.http.post('api/note-catalogue/delete-note', payload);
  }
}
