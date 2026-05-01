import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 space-y-2 w-80">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          [class]="toastClass(toast.type)"
          class="px-4 py-3 rounded-lg shadow-lg border flex items-start animate-slide-in"
        >
          <span class="mr-2 text-lg">{{ icon(toast.type) }}</span>
          <p class="flex-1 text-sm">{{ toast.message }}</p>
          <button
            (click)="toastService.remove(toast.id)"
            class="ml-2 text-gray-400 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      @keyframes slide-in {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      .animate-slide-in {
        animation: slide-in 0.2s ease-out;
      }
    `,
  ],
})
export class ToastComponent {
  toastService = inject(ToastService);

  toastClass(type: string): string {
    const map: Record<string, string> = {
      success: 'bg-green-50 border-green-200 text-green-800',
      error: 'bg-red-50 border-red-200 text-red-800',
      info: 'bg-blue-50 border-blue-200 text-blue-800',
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    };
    return map[type] || 'bg-gray-50 border-gray-200';
  }

  icon(type: string): string {
    const map: Record<string, string> = {
      success: '✅',
      error: '❌',
      info: 'ℹ️',
      warning: '⚠️',
    };
    return map[type] || '';
  }
}