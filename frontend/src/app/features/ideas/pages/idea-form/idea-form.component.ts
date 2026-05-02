import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IdeaService } from '../../services/idea.service';
import {
  IdeaMedia,
  IdeaRequest,
  IdeaStatus,
  STATUS_LABELS,
} from '../../models/idea.model';
import { ToastService } from '../../../../core/services/toast.service';
import { CategoryService } from '../../../categories/services/category.service';
import { Category } from '../../../categories/models/category.model';
import { MediaGalleryComponent } from '../../components/media-gallery.component';

@Component({
  selector: 'app-idea-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MediaGalleryComponent],
  templateUrl: './idea-form.component.html',
})
export class IdeaFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ideaService = inject(IdeaService);
  private toastService = inject(ToastService);
  private categoryService = inject(CategoryService);

  ideaId = signal<number | null>(null);
  isEditMode = computed(() => this.ideaId() !== null);
  loading = signal(false);
  saving = signal(false);
  categories = signal<Category[]>([]);
  mediaFiles = signal<IdeaMedia[]>([]);

  statusOptions = (Object.keys(STATUS_LABELS) as IdeaStatus[]).map((s) => ({
    value: s,
    label: STATUS_LABELS[s],
  }));

  form: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    hook: [''],
    script: [''],
    caption: [''],
    hashtags: [''],
    notes: [''],
    status: ['DRAFT' as IdeaStatus],
    scheduledAt: [null as string | null],
    tiktokVideoUrl: [''],
    categoryId: [null as number | null],
  });

  ngOnInit(): void {
    this.categoryService.list().subscribe({
      next: (res) => this.categories.set(res.data),
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.ideaId.set(+idParam);
      this.loadIdea(+idParam);
    }
  }

  private loadIdea(id: number): void {
    this.loading.set(true);
    this.ideaService.getById(id).subscribe({
      next: (res) => {
        const idea = res.data;
        this.form.patchValue({
          title: idea.title,
          hook: idea.hook || '',
          script: idea.script || '',
          caption: idea.caption || '',
          hashtags: idea.hashtags || '',
          notes: idea.notes || '',
          status: idea.status,
          scheduledAt: this.toDateTimeLocal(idea.scheduledAt),
          tiktokVideoUrl: idea.tiktokVideoUrl || '',
          categoryId: idea.categoryId ?? null,
        });
        this.mediaFiles.set(idea.mediaFiles ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Không tìm thấy ý tưởng');
        this.router.navigate(['/ideas']);
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const request: IdeaRequest = this.buildRequest();

    const obs = this.isEditMode()
      ? this.ideaService.update(this.ideaId()!, request)
      : this.ideaService.create(request);

    obs.subscribe({
      next: (res) => {
        this.toastService.success(
          this.isEditMode() ? 'Đã cập nhật' : 'Đã tạo ý tưởng'
        );
        this.router.navigate(['/ideas', res.data.id]);
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Lưu thất bại');
        this.saving.set(false);
      },
    });
  }

  private buildRequest(): IdeaRequest {
    const v = this.form.value;
    return {
      title: v.title,
      hook: v.hook || undefined,
      script: v.script || undefined,
      caption: v.caption || undefined,
      hashtags: v.hashtags || undefined,
      notes: v.notes || undefined,
      status: v.status,
      scheduledAt: v.scheduledAt ? this.toIsoString(v.scheduledAt) : null,
      tiktokVideoUrl: v.tiktokVideoUrl || undefined,
      categoryId: v.categoryId || null,
    };
  }

  // Convert ISO from backend → input datetime-local format
  private toDateTimeLocal(iso?: string): string | null {
    if (!iso) return null;
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  // datetime-local string → ISO for backend
  private toIsoString(dtLocal: string): string {
    return new Date(dtLocal).toISOString();
  }
}