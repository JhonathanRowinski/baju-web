import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  private readonly storageKey = 'theme';

  initialize() {
    const saved = localStorage.getItem(this.storageKey);

    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }

  toggle() {
    document.documentElement.classList.toggle('dark');

    localStorage.setItem(
      this.storageKey,
      document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light'
    );
  }
}