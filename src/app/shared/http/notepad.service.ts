import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotepadService {

    private httpClient = inject(HttpClient);

  constructor() { }

  createNewNote(payload) {
    return this.httpClient.post('api/note', payload);
  }

  updateNote(payload) {
    return this.httpClient.patch('api/note', payload);
  }

  fetchSpecificNote(id) {
    return this.httpClient.get(`api/note/id/${id}`);
  }
}
