import {
  Component,
  Input,
  OnInit,
  inject,
  signal,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IdeaService } from '../services/idea.service';
import { IdeaMedia } from '../models/idea.model';
import { ToastService } from '../../../core/services/toast.service';
import { MediaThumbnailComponent } from './media-thumbnail.component';

@Component({
  selector: 'app-media-gallery',
  standalone: true,
  imports: [CommonModule, MediaThumbnailComponent],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Media ({{ files().length }} file)
        </p>
        <label
          class="cursor-pointer px-3 py-1.5 text-sm border border-pink-300 text-pink-600 rounded-lg hover:bg-pink-50 transition flex items-center gap-1"
          [class.opacity-50]="uploading()"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          {{ uploading() ? 'Đang upload...' : 'Thêm file' }}
          <input
            type="file"
            class="hidden"
            multiple
            accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/webm"
            (change)="onFilesSelected($event)"
            [disabled]="uploading()"
          />
        </label>
      </div>

      @if (files().length === 0) {
        <div class="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center text-gray-400 text-sm">
          Chưa có file nào. Thêm ảnh hoặc video tham khảo cho ý tưởng.
        </div>
      } @else {
        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          @for (file of files(); track file.id) {
            <div class="relative group aspect-square rounded-lg overflow-hidden bg-gray-100 border">
              <app-media-thumbnail [ideaId]="ideaId" [media]="file" />

              <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-1 p-1">
                <p class="text-white text-xs text-center leading-tight line-clamp-2 w-full px-1">
                  {{ file.fileName }}
                </p>
                <p class="text-gray-300 text-xs">{{ formatSize(file.fileSize) }}</p>
                <button
                  (click)="onDelete(file)"
                  [disabled]="deleting() === file.id"
                  class="mt-1 px-2 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded disabled:opacity-50"
                >
                  {{ deleting() === file.id ? '...' : 'Xóa' }}
                </button>
              </div>

              @if (file.mediaType === 'VIDEO') {
                <div class="absolute top-1 left-1 bg-black/60 text-white text-xs px-1 py-0.5 rounded">
                  VIDEO
                </div>
              }
            </div>
          }
        </div>
      }

      @if (uploadErrors().length > 0) {
        <div class="space-y-1">
          @for (err of uploadErrors(); track err) {
            <p class="text-red-500 text-xs">{{ err }}</p>
          }
        </div>
      }
    </div>
  `,
})
export class MediaGalleryComponent implements OnInit {
  @Input({ required: true }) ideaId!: number;
  @Input() initialFiles: IdeaMedia[] = [];

  mediaChanged = output<IdeaMedia[]>();

  private ideaService = inject(IdeaService);
  private toastService = inject(ToastService);

  files = signal<IdeaMedia[]>([]);
  uploading = signal(false);
  deleting = signal<number | null>(null);
  uploadErrors = signal<string[]>([]);

  ngOnInit(): void {
    this.files.set([...this.initialFiles]);
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const selected = Array.from(input.files);
    input.value = '';
    this.uploadErrors.set([]);
    this.uploadSequentially(selected, 0);
  }

  private uploadSequentially(files: File[], index: number): void {
    if (index >= files.length) {
      this.uploading.set(false);
      return;
    }

    this.uploading.set(true);
    const file = files[index];

    this.ideaService.uploadMedia(this.ideaId, file).subscribe({
      next: (res) => {
        this.files.update((list) => [...list, res.data]);
        this.mediaChanged.emit(this.files());
        this.uploadSequentially(files, index + 1);
      },
      error: (err) => {
        const msg = `${file.name}: ${err.error?.error?.message || 'Upload thất bại'}`;
        this.uploadErrors.update((errs) => [...errs, msg]);
        this.uploadSequentially(files, index + 1);
      },
    });
  }

  onDelete(file: IdeaMedia): void {
    this.deleting.set(file.id);
    this.ideaService.deleteMedia(this.ideaId, file.id).subscribe({
      next: () => {
        this.files.update((list) => list.filter((f) => f.id !== file.id));
        this.mediaChanged.emit(this.files());
        this.deleting.set(null);
        this.toastService.success('Đã xóa file');
      },
      error: (err) => {
        this.toastService.error(err.error?.error?.message || 'Xóa file thất bại');
        this.deleting.set(null);
      },
    });
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
}
