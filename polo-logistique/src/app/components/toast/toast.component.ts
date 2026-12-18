import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    @if (toast.toast()) {
      <div class="toast" [class.toast--err]="toast.toast()!.type === 'err'">
        {{ toast.toast()!.msg }}
      </div>
    }
  `,
  styles: [`
    .toast {
      position: fixed;
      top: 18px;
      right: 18px;
      z-index: 9999;
      background: var(--navy2);
      color: var(--surface);
      padding: 14px 18px;
      border-radius: 18px;
      box-shadow: 0 16px 40px rgba(20,20,43,.15);
      font-size: 13px;
      font-weight: 700;
      max-width: 320px;
      animation: slideIn .22s ease;
    }
    .toast--err { background: var(--red); }
    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-12px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `],
})
export class ToastComponent {
  toast = inject(ToastService);
}
