import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AIGenerateRequest, AIGenerateResponse } from '../models/idea.model';
import { ApiResponse } from '../../../core/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class AIService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/ai`;

  generateIdea(request: AIGenerateRequest): Observable<ApiResponse<AIGenerateResponse>> {
    return this.http.post<ApiResponse<AIGenerateResponse>>(
      `${this.apiUrl}/generate-idea`,
      request
    );
  }
}
