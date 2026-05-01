import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IdeaStats } from '../models/dashboard.model';

interface ChartSegment {
  label: string;
  value: number;
  color: string;
  percentage: number;
  startAngle: number;
  endAngle: number;
}

@Component({
  selector: 'app-status-donut-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col md:flex-row items-center gap-6">
      <!-- Donut SVG -->
      <div class="relative">
        <svg width="180" height="180" viewBox="0 0 180 180">
          @if (totalValue() === 0) {
            <circle cx="90" cy="90" r="70" fill="none" stroke="#e5e7eb" stroke-width="24" />
          } @else {
            @for (seg of segments(); track seg.label) {
              <path
                [attr.d]="arcPath(seg)"
                fill="none"
                [attr.stroke]="seg.color"
                stroke-width="24"
              />
            }
          }
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <p class="text-3xl font-bold text-gray-800">{{ totalValue() }}</p>
          <p class="text-xs text-gray-500">Tổng</p>
        </div>
      </div>

      <!-- Legend -->
      <div class="flex-1 space-y-2 w-full">
        @for (seg of segments(); track seg.label) {
          <div class="flex items-center justify-between text-sm">
            <div class="flex items-center">
              <span
                class="w-3 h-3 rounded-sm mr-2"
                [style.background-color]="seg.color"
              ></span>
              <span class="text-gray-700">{{ seg.label }}</span>
            </div>
            <div class="text-gray-600">
              <span class="font-medium">{{ seg.value }}</span>
              <span class="text-gray-400 ml-2">{{ seg.percentage.toFixed(0) }}%</span>
            </div>
          </div>
        }

        @if (totalValue() === 0) {
          <p class="text-sm text-gray-500 text-center py-4">
            Chưa có dữ liệu
          </p>
        }
      </div>
    </div>
  `,
})
export class StatusDonutChartComponent {
  private _stats = signal<IdeaStats | null>(null);

  @Input({ required: true }) set stats(value: IdeaStats) {
    this._stats.set(value);
  }

  totalValue = computed(() => {
    const s = this._stats();
    if (!s) return 0;
    return s.draft + s.ready + s.scheduled + s.posted + s.archived;
  });

  segments = computed<ChartSegment[]>(() => {
    const s = this._stats();
    if (!s) return [];

    const data = [
      { label: 'Bản nháp', value: s.draft, color: '#9ca3af' },
      { label: 'Sẵn sàng', value: s.ready, color: '#3b82f6' },
      { label: 'Đã lên lịch', value: s.scheduled, color: '#eab308' },
      { label: 'Đã đăng', value: s.posted, color: '#22c55e' },
      { label: 'Lưu trữ', value: s.archived, color: '#ef4444' },
    ].filter((d) => d.value > 0);

    const total = data.reduce((sum, d) => sum + d.value, 0);
    if (total === 0) return [];

    let startAngle = -90; // bắt đầu từ 12h
    return data.map((d) => {
      const percentage = (d.value / total) * 100;
      const angleSpan = (d.value / total) * 360;
      const endAngle = startAngle + angleSpan;
      const seg: ChartSegment = {
        label: d.label,
        value: d.value,
        color: d.color,
        percentage,
        startAngle,
        endAngle,
      };
      startAngle = endAngle;
      return seg;
    });
  });

  arcPath(seg: ChartSegment): string {
    // Trường hợp đặc biệt: 1 segment chiếm 100% → vẽ full circle
    if (seg.endAngle - seg.startAngle >= 359.99) {
      return 'M 90 20 A 70 70 0 1 1 89.99 20';
    }

    const r = 70;
    const cx = 90;
    const cy = 90;

    const startRad = (seg.startAngle * Math.PI) / 180;
    const endRad = (seg.endAngle * Math.PI) / 180;

    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);

    const largeArc = seg.endAngle - seg.startAngle > 180 ? 1 : 0;

    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
  }
}