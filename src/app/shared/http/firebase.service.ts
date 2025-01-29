import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Database, ref, get, onValue, off } from '@angular/fire/database';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
  private platformId = inject(PLATFORM_ID);
  private db: Database | null = null;
  private dataSubject = new BehaviorSubject<any>(null);
  data$: Observable<any> = this.dataSubject.asObservable();
  private dbRef: any;
  private listeners = new Map<string, any>();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.db = inject(Database);
    }
  }

  async readData(path: string): Promise<any> {
    if (!this.db) return null;
    const snapshot = await get(ref(this.db, path));
    return snapshot.exists() ? snapshot.val() : null;
  }

  subscribeToData(path: string) {
    if (this.listeners.has(path)) {
      console.warn(`Already subscribed to ${path}`);
      return;
    }

    const dbRef = ref(this.db, path);
    const unsubscribe = onValue(dbRef, (snapshot) => {
      this.dataSubject.next(snapshot.val());
    });

    this.listeners.set(path, { ref: dbRef, unsubscribe });
  }

  unsubscribeFromData(path: string) {
    if (this.listeners.has(path)) {
      const listener = this.listeners.get(path);
      off(listener.ref); // Remove listener
      this.listeners.delete(path);
      console.log(`Unsubscribed from ${path}`);
    } else {
      console.warn(`No active subscription found for ${path}`);
    }
  }
}
