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
import { AIService } from '../../services/ai.service';
import {
  IdeaMedia,
  IdeaRequest,
  IdeaStatus,
  SlideStyle,
  STATUS_LABELS,
  SLIDE_STYLE_OPTIONS,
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
  private aiService = inject(AIService);
  private toastService = inject(ToastService);
  private categoryService = inject(CategoryService);

  // ── Core state ──────────────────────────────────────────────────────────────
  ideaId = signal<number | null>(null);
  isEditMode = computed(() => this.ideaId() !== null);
  loading = signal(false);
  saving = signal(false);
  categories = signal<Category[]>([]);
  mediaFiles = signal<IdeaMedia[]>([]);

  // ── Tab & AI state ───────────────────────────────────────────────────────────
  activeTab = signal<'manual' | 'ai'>('manual');
  aiScript = signal('');
  aiStyle = signal<SlideStyle>('minimal');
  aiGenerating = signal(false);
  pendingSlides = signal<string[]>([]);
  aiGenerated = signal(false);

  readonly slideStyleOptions = SLIDE_STYLE_OPTIONS;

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

  // ── AI Generate ──────────────────────────────────────────────────────────────

  onAiScriptInput(event: Event): void {
    this.aiScript.set((event.target as HTMLTextAreaElement).value);
  }

  onAiStyleChange(event: Event): void {
    this.aiStyle.set((event.target as HTMLSelectElement).value as SlideStyle);
  }

  generateWithAI(): void {
    const script = this.aiScript().trim();
    if (!script) return;

    this.aiGenerating.set(true);
    this.aiService
      .generateIdea({ scriptContent: script, slideStyle: this.aiStyle() })
      .subscribe({
        next: (res) => {
          const data = res.data;
          this.form.patchValue({
            title: data.title,
            hook: data.hook,
            script: data.script,
            caption: data.caption,
            hashtags: data.hashtags,
            notes: data.notes,
          });
          this.pendingSlides.set(data.slideImages ?? []);
          this.aiGenerated.set(true);
          this.aiGenerating.set(false);
          this.toastService.success('AI đã điền form xong — kiểm tra và lưu nhé!');
        },
        error: (err) => {
          this.toastService.error(err.error?.error?.message || 'AI generate thất bại');
          this.aiGenerating.set(false);
        },
      });
  }

  // ── Submit ───────────────────────────────────────────────────────────────────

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
        const ideaId = res.data.id;
        const slides = this.pendingSlides();
        if (!this.isEditMode() && slides.length > 0) {
          this.uploadSlidesSequentially(ideaId, slides, 0);
        } else {
          this.toastService.success(this.isEditMode() ? 'Đã cập nhật' : 'Đã tạo ý tưởng');
          this.router.navigate(['/ideas', ideaId]);
        }
      },
      error: (err) => {
        this.toastService.error(err.displayMessage || 'Lưu thất bại');
        this.saving.set(false);
      },
    });
  }

  private uploadSlidesSequentially(ideaId: number, slides: string[], index: number): void {
    if (index >= slides.length) {
      this.toastService.success(`Đã tạo ý tưởng với ${slides.length} slide`);
      this.router.navigate(['/ideas', ideaId]);
      return;
    }
    const file = this.base64ToFile(slides[index], index);
    this.ideaService.uploadMedia(ideaId, file).subscribe({
      next: () => this.uploadSlidesSequentially(ideaId, slides, index + 1),
      error: () => this.uploadSlidesSequentially(ideaId, slides, index + 1),
    });
  }

  private base64ToFile(base64: string, index: number): File {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], `slide-${index + 1}.png`, { type: 'image/png' });
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────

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

  private toDateTimeLocal(iso?: string): string | null {
    if (!iso) return null;
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  private toIsoString(dtLocal: string): string {
    return new Date(dtLocal).toISOString();
  }
}
