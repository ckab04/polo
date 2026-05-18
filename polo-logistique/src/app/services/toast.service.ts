import { Injectable, signal } from '@angular/core';

export interface Toast {
  msg: string;
  type: 'ok' | 'err';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toast = signal<Toast | null>(null);

  private timer: ReturnType<typeof setTimeout> | null = null;

  show(msg: string, type: 'ok' | 'err' = 'ok'): void {
    if (this.timer) clearTimeout(this.timer);
    this.toast.set({ msg, type });
    this.timer = setTimeout(() => this.toast.set(null), 3000);
  }
}
