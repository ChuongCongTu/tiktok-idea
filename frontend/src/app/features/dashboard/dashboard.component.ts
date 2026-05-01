import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from './services/dashboard.service';
import { DashboardSummary } from './models/dashboard.model';
import { ToastService } from '../../core/services/toast.service';
import { StatusBadgeComponent } from '../ideas/components/status-badge.component';
import { StatusDonutChartComponent } from './components/status-donut-chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    StatusBadgeComponent,
    StatusDonutChartComponent,
  ],
  template: `
    <div class="p-8">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p class="text-gray-600 mt-1">
            Xin chào,
            <span class="font-medium">
              {{ authService.currentUser()?.fullName || authService.currentUser()?.email }}
            </span>
            👋
          </p>
        </div>
        <a
          routerLink="/ideas/new"
          class="bg-pink-600 hover:bg-pink-700 text-white px-5 py-2.5 rounded-lg font-medium transition flex items-center"
        >
          <span class="mr-1">+</span> Ý tưởng mới
        </a>
      </div>

      @if (loading()) {
        <div class="text-center py-16 text-gray-500">Đang tải dữ liệu...</div>
      } @else if (summary()) {
        <!-- Stats cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-white rounded-xl border p-5">
            <p class="text-gray-500 text-sm">Tổng ý tưởng</p>
            <p class="text-3xl font-bold text-gray-800 mt-2">
              {{ summary()!.stats.total }}
            </p>
          </div>

          <div class="bg-white rounded-xl border p-5">
            <p class="text-gray-500 text-sm">Bản nháp</p>
            <p class="text-3xl font-bold text-gray-600 mt-2">
              {{ summary()!.stats.draft }}
            </p>
          </div>

          <div class="bg-white rounded-xl border p-5">
            <p class="text-gray-500 text-sm">Đã lên lịch</p>
            <p class="text-3xl font-bold text-yellow-600 mt-2">
              {{ summary()!.stats.scheduled }}
            </p>
          </div>

          <div class="bg-white rounded-xl border p-5">
            <p class="text-gray-500 text-sm">Đã đăng</p>
            <p class="text-3xl font-bold text-green-600 mt-2">
              {{ summary()!.stats.posted }}
            </p>
          </div>
        </div>

        <!-- Main content grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Donut chart -->
          <div class="bg-white rounded-xl border p-6">
            <h2 class="text-lg font-semibold text-gray-800 mb-4">
              Phân bố trạng thái
            </h2>
            <app-status-donut-chart [stats]="summary()!.stats" />
          </div>

          <!-- Upcoming scheduled -->
          <div class="bg-white rounded-xl border p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-semibold text-gray-800">
                ⏰ Sắp đăng
              </h2>
              <a
                routerLink="/ideas"
                [queryParams]="{ status: 'SCHEDULED' }"
                class="text-sm text-pink-600 hover:underline"
              >
                Xem tất cả
              </a>
            </div>

            @if (summary()!.upcomingScheduled.length === 0) {
              <p class="text-sm text-gray-500 text-center py-8">
                Chưa có ý tưởng nào được lên lịch
              </p>
            } @else {
              <div class="space-y-3">
                @for (idea of summary()!.upcomingScheduled; track idea.id) {
                  <a
                    [routerLink]="['/ideas', idea.id]"
                    class="block p-3 border rounded-lg hover:bg-gray-50 transition"
                  >
                    <p class="font-medium text-gray-800 line-clamp-1">
                      {{ idea.title }}
                    </p>
                    <p class="text-xs text-yellow-600 mt-1">
                      📅 {{ idea.scheduledAt | date: 'dd/MM/yyyy HH:mm' }}
                    </p>
                  </a>
                }
              </div>
            }
          </div>

          <!-- Recent ideas -->
          <div class="bg-white rounded-xl border p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-semibold text-gray-800">
                💡 Tạo gần đây
              </h2>
              <a
                routerLink="/ideas"
                class="text-sm text-pink-600 hover:underline"
              >
                Xem tất cả
              </a>
            </div>

            @if (summary()!.recentIdeas.length === 0) {
              <div class="text-center py-8">
                <p class="text-sm text-gray-500 mb-3">
                  Bắt đầu với ý tưởng đầu tiên
                </p>
                <a
                  routerLink="/ideas/new"
                  class="inline-block px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg text-sm"
                >
                  + Tạo ngay
                </a>
              </div>
            } @else {
              <div class="space-y-3">
                @for (idea of summary()!.recentIdeas; track idea.id) {
                  <a
                    [routerLink]="['/ideas', idea.id]"
                    class="block p-3 border rounded-lg hover:bg-gray-50 transition"
                  >
                    <div class="flex items-start justify-between gap-2 mb-1">
                      <p class="font-medium text-gray-800 line-clamp-1 flex-1">
                        {{ idea.title }}
                      </p>
                      <app-status-badge [status]="idea.status" />
                    </div>
                    <p class="text-xs text-gray-500">
                      {{ idea.createdAt | date: 'dd/MM/yyyy HH:mm' }}
                    </p>
                  </a>
                }
              </div>
            }
          </div>
        </div>

        <!-- Recently posted -->
        @if (summary()!.recentlyPosted.length > 0) {
          <div class="bg-white rounded-xl border p-6 mt-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-semibold text-gray-800">
                ✅ Đã đăng gần đây
              </h2>
              <a
                routerLink="/ideas"
                [queryParams]="{ status: 'POSTED' }"
                class="text-sm text-pink-600 hover:underline"
              >
                Xem tất cả
              </a>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              @for (idea of summary()!.recentlyPosted; track idea.id) {
                <a
                  [routerLink]="['/ideas', idea.id]"
                  class="block p-4 border rounded-lg hover:bg-gray-50 transition"
                >
                  <p class="font-medium text-gray-800 line-clamp-1 mb-1">
                    {{ idea.title }}
                  </p>
                  <p class="text-xs text-green-600">
                    📤 {{ idea.postedAt | date: 'dd/MM/yyyy' }}
                  </p>
                  @if (idea.tiktokVideoUrl) {
                    <p class="text-xs text-pink-600 mt-1 line-clamp-1">
                      🔗 {{ idea.tiktokVideoUrl }}
                    </p>
                  }
                </a>
              }
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      .line-clamp-1 {
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  private dashboardService = inject(DashboardService);
  private toastService = inject(ToastService);

  summary = signal<DashboardSummary | null>(null);
  loading = signal(false);

  ngOnInit(): void {
    this.loadSummary();
  }

  private loadSummary(): void {
    this.loading.set(true);
    this.dashboardService.getSummary().subscribe({
      next: (res) => {
        this.summary.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Lỗi tải dashboard');
        this.loading.set(false);
      },
    });
  }
}