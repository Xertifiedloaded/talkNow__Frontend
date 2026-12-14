import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiPost, FeedResponse, PostResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class PostService {
  private readonly api = inject(ApiService);

  getFeed(params: { page?: number; limit?: number; search?: string; category?: string } = {}) {
    return this.api.get<FeedResponse>('/posts', params);
  }

  getById(id: string) {
    return this.api.get<PostResponse>(`/posts/${encodeURIComponent(id)}`);
  }

  create(payload: { title: string; category: string; content: string; images?: string[] }) {
    return this.api.post<{ post: ApiPost }>('/posts', { ...payload, body: payload.content });
  }

  delete(id: string) {
    return this.api.delete<{ message: string }>(`/posts/${encodeURIComponent(id)}`);
  }

  react(id: string, reaction = 'like') {
    return this.api.post<{ success: boolean }>(`/posts/${encodeURIComponent(id)}/reactions`, {
      reaction,
    });
  }
}
