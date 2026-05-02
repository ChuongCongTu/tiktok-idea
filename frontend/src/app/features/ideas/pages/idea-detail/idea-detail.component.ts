import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IdeaService } from '../../services/idea.service';
import { StatusBadgeComponent } from '../../components/status-badge.component';
import { MediaGalleryComponent } from '../../components/media-gallery.component';
import { ToastService } from '../../../../core/services/toast.service';
import { Idea, IdeaMedia, IdeaStatus, STATUS_LABELS } from '../../models/idea.model';

@Component({
  selector: 'app-idea-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, MediaGalleryComponent],
  templateUrl: './idea-detail.component.html',
})
export class IdeaDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ideaService = inject(IdeaService);
  private toastService = inject(ToastService);

  idea = signal<Idea | null>(null);
  loading = signal(false);
  changing = signal(false);

  statusOptions = (Object.keys(STATUS_LABELS) as IdeaStatus[]).map((s) => ({
    value: s,
    label: STATUS_LABELS[s],
  }));

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadIdea(+id);
  }

  private loadIdea(id: number): void {
    this.loading.set(true);
    this.ideaService.getById(id).subscribe({
      next: (res) => {
        this.idea.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Không tìm thấy');
        this.router.navigate(['/ideas']);
      },
    });
  }

  quickChangeStatus(status: IdeaStatus): void {
    const current = this.idea();
    if (!current || status === current.status) return;

    // POSTED cần URL TikTok → chuyển sang form sửa
    if (status === 'POSTED' && !current.tiktokVideoUrl) {
      const url = prompt('Nhập link TikTok của video đã đăng (có thể bỏ trống):');
      this.changing.set(true);
      this.ideaService
        .changeStatus(current.id, {
          status,
          tiktokVideoUrl: url || undefined,
        })
        .subscribe({
          next: (res) => {
            this.idea.set(res.data);
            this.toastService.success('Đã cập nhật trạng thái');
            this.changing.set(false);
          },
          error: (err) => {
            this.toastService.error(err.displayMessage || 'Lỗi');
            this.changing.set(false);
          },
        });
      return;
    }

    this.changing.set(true);
    this.ideaService.changeStatus(current.id, { status }).subscribe({
      next: (res) => {
        this.idea.set(res.data);
        this.toastService.success('Đã cập nhật trạng thái');
        this.changing.set(false);
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Lỗi');
        this.changing.set(false);
      },
    });
  }

  onMediaChanged(updated: IdeaMedia[]): void {
    const current = this.idea();
    if (current) {
      this.idea.set({ ...current, mediaFiles: updated });
    }
  }

  onDelete(): void {
    const current = this.idea();
    if (!current) return;
    if (!confirm(`Bạn chắc chắn xóa "${current.title}"?`)) return;

    this.ideaService.delete(current.id).subscribe({
      next: () => {
        this.toastService.success('Đã xóa ý tưởng');
        this.router.navigate(['/ideas']);
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Xóa thất bại');
      },
    });
  }
}