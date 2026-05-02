import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models/category.model';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './category-list.component.html',
})
export class CategoryListComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  categories = signal<Category[]>([]);
  loading = signal(false);
  saving = signal(false);
  showForm = signal(false);
  editingId = signal<number | null>(null);

  isEditMode = computed(() => this.editingId() !== null);

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    color: ['#6366f1'],
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  openCreate(): void {
    this.form.reset({ name: '', color: '#6366f1' });
    this.editingId.set(null);
    this.showForm.set(true);
  }

  openEdit(category: Category): void {
    this.form.reset({ name: category.name, color: category.color || '#6366f1' });
    this.editingId.set(category.id);
    this.showForm.set(true);
  }

  cancel(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const { name, color } = this.form.value;
    const request = { name: name.trim(), color: color || undefined };

    const obs = this.isEditMode()
      ? this.categoryService.update(this.editingId()!, request)
      : this.categoryService.create(request);

    obs.subscribe({
      next: () => {
        this.toastService.success(
          this.isEditMode() ? 'Đã cập nhật danh mục' : 'Tạo danh mục thành công'
        );
        this.showForm.set(false);
        this.editingId.set(null);
        this.saving.set(false);
        this.loadCategories();
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Lưu thất bại');
        this.saving.set(false);
      },
    });
  }

  onDelete(category: Category): void {
    if (
      !confirm(
        `Xóa danh mục "${category.name}"?\nCác ý tưởng thuộc danh mục này sẽ không bị xóa.`
      )
    )
      return;

    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.toastService.success('Đã xóa danh mục');
        this.loadCategories();
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Xóa thất bại');
      },
    });
  }

  private loadCategories(): void {
    this.loading.set(true);
    this.categoryService.list().subscribe({
      next: (res) => {
        this.categories.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Lỗi tải danh mục');
        this.loading.set(false);
      },
    });
  }
}
