import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { IdeaService } from '../../services/idea.service';
import {
  Idea,
  IdeaStatus,
  STATUS_LABELS,
} from '../../models/idea.model';
import { StatusBadgeComponent } from '../../components/status-badge.component';
import { MediaThumbnailComponent } from '../../components/media-thumbnail.component';
import { ToastService } from '../../../../core/services/toast.service';
import { ActivatedRoute } from '@angular/router';
import { CategoryService } from '../../../categories/services/category.service';
import { Category } from '../../../categories/models/category.model';

@Component({
  selector: 'app-idea-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent, MediaThumbnailComponent],
  templateUrl: './idea-list.component.html',
  styles: [
    `
      .line-clamp-1 {
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .line-clamp-2 {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    `,
  ],
})
export class IdeaListComponent implements OnInit {
  private ideaService = inject(IdeaService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);
  private categoryService = inject(CategoryService);

  ideas = signal<Idea[]>([]);
  loading = signal(false);
  currentPage = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  categories = signal<Category[]>([]);

  searchTerm = '';
  statusFilter: IdeaStatus | '' = '';
  categoryFilter: number | '' = '';
  pageSize = 12;

  private searchSubject = new Subject<string>();

  statusOptions = (Object.keys(STATUS_LABELS) as IdeaStatus[]).map((s) => ({
    value: s,
    label: STATUS_LABELS[s],
  }));

  ngOnInit(): void {
    this.categoryService.list().subscribe({
      next: (res) => this.categories.set(res.data),
    });

    // Đọc query param status từ URL (vd: /ideas?status=SCHEDULED)
    this.route.queryParams.subscribe((params) => {
      if (params['status']) {
        this.statusFilter = params['status'] as IdeaStatus;
      }
      this.loadIdeas();
    });

    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage.set(0);
      this.loadIdeas();
    });
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  onFilterChange(): void {
    this.currentPage.set(0);
    this.loadIdeas();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.categoryFilter = '';
    this.currentPage.set(0);
    this.loadIdeas();
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages()) return;
    this.currentPage.set(page);
    this.loadIdeas();
  }

  pageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const max = 5;

    let start = Math.max(0, current - 2);
    let end = Math.min(total, start + max);
    start = Math.max(0, end - max);

    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  private loadIdeas(): void {
    this.loading.set(true);
    this.ideaService
      .list({
        search: this.searchTerm || undefined,
        status: this.statusFilter || undefined,
        categoryId: this.categoryFilter || undefined,
        page: this.currentPage(),
        size: this.pageSize,
      })
      .subscribe({
        next: (res) => {
          this.ideas.set(res.data.content);
          this.totalPages.set(res.data.totalPages);
          this.totalElements.set(res.data.totalElements);
          this.loading.set(false);
        },
        error: (err) => {
          this.toastService.error(err.displayMessage || 'Lỗi tải dữ liệu');
          this.loading.set(false);
        },
      });
  }
}