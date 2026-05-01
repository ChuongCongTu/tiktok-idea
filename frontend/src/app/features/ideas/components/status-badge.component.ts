import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IdeaStatus,
  STATUS_COLORS,
  STATUS_LABELS,
} from '../models/idea.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      [class]="colorClass"
      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"
    >
      {{ label }}
    </span>
  `,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: IdeaStatus;

  get label(): string {
    return STATUS_LABELS[this.status] || this.status;
  }

  get colorClass(): string {
    return STATUS_COLORS[this.status] || 'bg-gray-100 text-gray-700';
  }
}