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
      top: 16px;
      right: 16px;
      z-index: 9999;
      background: #198754;
      color: #fff;
      padding: 10px 18px;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,.25);
      font-size: 13px;
      font-weight: bold;
      max-width: 300px;
      animation: slideIn .2s ease;
    }
    .toast--err { background: #DC3545; }
    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-8px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `],
})
export class ToastComponent {
  toast = inject(ToastService);
}
