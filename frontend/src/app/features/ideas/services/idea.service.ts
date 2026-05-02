import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiResponse,
  PageResponse,
} from '../../../core/models/api-response.model';
import {
  ChangeStatusRequest,
  Idea,
  IdeaFilter,
  IdeaMedia,
  IdeaRequest,
} from '../models/idea.model';

@Injectable({ providedIn: 'root' })
export class IdeaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/ideas`;

  list(filter: IdeaFilter = {}): Observable<ApiResponse<PageResponse<Idea>>> {
    let params = new HttpParams();
    if (filter.status) params = params.set('status', filter.status);
    if (filter.search) params = params.set('search', filter.search);
    if (filter.categoryId) params = params.set('categoryId', filter.categoryId);
    if (filter.page !== undefined) params = params.set('page', filter.page);
    if (filter.size !== undefined) params = params.set('size', filter.size);

    return this.http.get<ApiResponse<PageResponse<Idea>>>(this.apiUrl, {
      params,
    });
  }

  getById(id: number): Observable<ApiResponse<Idea>> {
    return this.http.get<ApiResponse<Idea>>(`${this.apiUrl}/${id}`);
  }

  create(request: IdeaRequest): Observable<ApiResponse<Idea>> {
    return this.http.post<ApiResponse<Idea>>(this.apiUrl, request);
  }

  update(id: number, request: IdeaRequest): Observable<ApiResponse<Idea>> {
    return this.http.put<ApiResponse<Idea>>(`${this.apiUrl}/${id}`, request);
  }

  delete(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  changeStatus(
    id: number,
    request: ChangeStatusRequest
  ): Observable<ApiResponse<Idea>> {
    return this.http.patch<ApiResponse<Idea>>(
      `${this.apiUrl}/${id}/status`,
      request
    );
  }

  uploadMedia(ideaId: number, file: File): Observable<ApiResponse<IdeaMedia>> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ApiResponse<IdeaMedia>>(
      `${this.apiUrl}/${ideaId}/media`,
      form
    );
  }

  deleteMedia(ideaId: number, mediaId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(
      `${this.apiUrl}/${ideaId}/media/${mediaId}`
    );
  }

  downloadMedia(ideaId: number, mediaId: number): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/${ideaId}/media/${mediaId}`,
      { responseType: 'blob' }
    );
  }
}