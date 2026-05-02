import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IdeaService } from '../services/idea.service';
import { IdeaMedia } from '../models/idea.model';

@Component({
  selector: 'app-media-thumbnail',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (blobUrl()) {
      <img
        [src]="blobUrl()!"
        [alt]="media.fileName"
        class="w-full h-full object-cover"
      />
    } @else {
      <div class="w-full h-full flex items-center justify-center text-gray-400">
        @if (media.mediaType === 'VIDEO') {
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M15 10l4.553-2.276A1 1 0 0121 8.723v6.554a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        } @else {
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        }
      </div>
    }
  `,
})
export class MediaThumbnailComponent implements OnInit, OnDestroy {
  @Input({ required: true }) ideaId!: number;
  @Input({ required: true }) media!: IdeaMedia;

  private ideaService = inject(IdeaService);
  blobUrl = signal<string | null>(null);

  ngOnInit(): void {
    if (this.media.mediaType === 'IMAGE') {
      this.ideaService
        .downloadMedia(this.ideaId, this.media.id)
        .subscribe((blob) => {
          this.blobUrl.set(URL.createObjectURL(blob));
        });
    }
  }

  ngOnDestroy(): void {
    const url = this.blobUrl();
    if (url) URL.revokeObjectURL(url);
  }
}
