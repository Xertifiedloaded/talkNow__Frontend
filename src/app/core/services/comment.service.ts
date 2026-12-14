import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiComment } from '../models';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private readonly api = inject(ApiService);

  create(postId: string, content: string) {
    return this.api.post<{ comment: ApiComment }>(`/posts/${encodeURIComponent(postId)}/comments`, {
      content,
    });
  }

  edit(commentId: string, content: string) {
    return this.api.patch<{ message: string }>(`/comments/${encodeURIComponent(commentId)}`, {
      content,
    });
  }

  delete(commentId: string) {
    return this.api.delete<{ message: string }>(`/comments/${encodeURIComponent(commentId)}`);
  }

  react(commentId: string, reaction = 'like') {
    return this.api.post<{ success: boolean }>(
      `/comments/${encodeURIComponent(commentId)}/reactions`,
      { reaction },
    );
  }
}
