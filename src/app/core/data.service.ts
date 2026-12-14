import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { PostService } from './services/post.service';
import { CommentService } from './services/comment.service';
import { UploadService } from './services/upload.service';
import { ApiComment, ApiPost, Question } from './models';

@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly postsApi = inject(PostService);
  private readonly commentsApi = inject(CommentService);
  private readonly uploadsApi = inject(UploadService);
  readonly categories = [
    'All',
    'General',
    'Money & Banking',
    'Housing',
    'Education',
    'Jobs & Careers',
    'Tech',
    'Government & ID',
    'Health',
    'Transport',
  ];
  readonly questions = signal<Question[]>([]);
  readonly comments = signal<ApiComment[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly currentPost = signal<ApiPost | null>(null);

  async loadFeed(
    options: { page?: number; search?: string; category?: string } = {},
  ): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const response = await firstValueFrom(
        this.postsApi.getFeed({
          page: options.page ?? 1,
          limit: 20,
          search: options.search || undefined,
          category: options.category && options.category !== 'All' ? options.category : undefined,
        }),
      );
      this.questions.set((response.posts ?? []).map(post => this.toQuestion(post)));
    } catch (error) {
      this.error.set(this.errorMessage(error, 'Could not load the community feed.'));
    } finally {
      this.loading.set(false);
    }
  }

  async loadPost(id: string): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const response = await firstValueFrom(this.postsApi.getById(id));
      this.currentPost.set(response.post);
      this.comments.set(response.comments ?? []);
    } catch (error) {
      this.currentPost.set(null);
      this.comments.set([]);
      this.error.set(this.errorMessage(error, 'Could not load this question.'));
    } finally {
      this.loading.set(false);
    }
  }

  async createPost(payload: {
    title: string;
    category: string;
    content: string;
    images?: string[];
  }): Promise<ApiPost> {
    const response = await firstValueFrom(this.postsApi.create(payload));
    return response.post;
  }

  async createComment(postId: string, content: string): Promise<ApiComment> {
    const response = await firstValueFrom(this.commentsApi.create(postId, content));
    this.comments.update(items => [...items, response.comment]);
    return response.comment;
  }

  reactToPost(postId: string, reaction = 'like') {
    return this.postsApi.react(postId, reaction);
  }

  reactToComment(commentId: string, reaction = 'like') {
    return this.commentsApi.react(commentId, reaction);
  }

  deletePost(postId: string) {
    return this.postsApi.delete(postId);
  }

  deleteComment(commentId: string) {
    return this.commentsApi.delete(commentId);
  }

  async uploadImage(file: File): Promise<string> {
    return this.uploadsApi.uploadImage(file);
  }

  toQuestion(post: ApiPost): Question {
    const author = typeof post.author === 'string' ? post.author : post.author?.name;
    const title = post.title ?? 'Untitled question';
    const content = post.content ?? post.body ?? post.excerpt ?? '';
    const authorName = author ?? post.authorName ?? 'Community member';
    const id = String(post._id ?? post.id ?? '');
    return {
      id,
      category: post.category ?? 'General',
      title,
      excerpt: post.excerpt ?? content,
      body: content,
      author: authorName,
      initials: this.initials(authorName),
      when: this.timeAgo(post.createdAt),
      answers: Number(post.commentCount ?? post.commentsCount ?? 0),
      helpful: this.reactionCount(post.reactions) + Number(post.reactionCount ?? 0),
      raw: post,
    };
  }

  private initials(name: string): string {
    return (
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0])
        .join('')
        .toUpperCase() || 'WN'
    );
  }

  private reactionCount(reactions: unknown[] | Record<string, unknown> | undefined): number {
    if (Array.isArray(reactions)) return reactions.length;
    if (reactions && typeof reactions === 'object') return Object.keys(reactions).length;
    return 0;
  }

  private timeAgo(value?: string | Date): string {
    if (!value) return 'Recently';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently';
    const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return days < 7 ? `${days}d ago` : date.toLocaleDateString();
  }

  private errorMessage(error: unknown, fallback: string): string {
    const value = error as { error?: { message?: string }; message?: string };
    return value?.error?.message ?? value?.message ?? fallback;
  }
}
