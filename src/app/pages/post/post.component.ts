import { Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/data.service';
import { AuthService } from '../../core/services/auth.service';
import { ApiComment } from '../../core/models';

@Component({
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule],
  template: `
    <main class="page-wrap max-w-5xl py-8 sm:py-10">
      <a
        routerLink="/"
        class="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand"
      >
        ← All questions
      </a>

      @if (data.loading()) {
        <div class="card p-8 text-center text-sm text-muted">Loading question…</div>
      } @else if (question(); as item) {
        <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
          <section>
            <article class="card p-5 sm:p-8">
              <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span class="chip">{{ item.category }}</span>
                <span class="text-xs text-muted"> Asked {{ item.when }} </span>
              </div>

              <h1 class="text-2xl font-bold leading-tight sm:text-3xl">
                {{ item.title }}
              </h1>

              <div class="mt-5 flex items-center gap-3">
                <span
                  class="grid size-10 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-dark"
                >
                  {{ item.initials }}
                </span>

                <div>
                  <p class="text-sm font-semibold">{{ item.author }}</p>
                  <p class="text-xs text-muted">Community member</p>
                </div>
              </div>

              <p class="mt-6 whitespace-pre-line text-sm leading-7 text-ink-soft">
                {{ item.body || item.excerpt }}
              </p>

              @if (item.raw?.['images']; as images) {
                @if (isImages(images)) {
                  <div class="mt-5 grid gap-3 sm:grid-cols-2">
                    @for (url of images; track url) {
                      <img
                        [src]="url"
                        alt="Question attachment"
                        class="max-h-80 w-full rounded-control object-cover"
                      />
                    }
                  </div>
                }
              }

              <div class="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
                <button
                  type="button"
                  class="btn-secondary min-h-10"
                  (click)="react()"
                  [disabled]="reacting"
                >
                  ♡ Helpful {{ item.helpful }}
                </button>

                @if (auth.isAuthenticated()) {
                  <button
                    type="button"
                    class="btn-secondary min-h-10"
                    (click)="deletePost()"
                    [disabled]="deleting"
                  >
                    {{ deleting ? 'Deleting…' : 'Delete question' }}
                  </button>
                }
              </div>

              @if (error) {
                <p class="mt-3 text-sm text-danger">{{ error }}</p>
              }
            </article>

            <section class="mt-7">
              <div class="mb-4 flex items-center justify-between">
                <h2 class="text-xl font-bold">{{ data.comments().length }} answers</h2>
                <span class="text-xs text-muted">Community responses</span>
              </div>

              @for (comment of data.comments(); track comment._id ?? comment.id) {
                <article class="card mb-3 p-5">
                  <div class="mb-3 flex items-center gap-2">
                    <span
                      class="grid size-8 place-items-center rounded-full bg-gold/25 text-xs font-bold text-ink"
                    >
                      {{ initials(authorName(comment)) }}
                    </span>

                    <span class="text-sm font-semibold">
                      {{ authorName(comment) }}
                    </span>

                    <span class="text-xs text-muted">
                      {{ comment.createdAt ? (comment.createdAt | date: 'medium') : '' }}
                    </span>
                  </div>

                  <p class="whitespace-pre-line text-sm leading-7 text-ink-soft">
                    {{ comment.content }}
                  </p>

                  <div class="mt-4 flex gap-4 text-xs font-semibold text-brand">
                    <button type="button" (click)="reactComment(comment)">♡ Helpful</button>

                    <button type="button" (click)="deleteComment(comment)">Delete</button>
                  </div>
                </article>
              }

              @if (!data.comments().length) {
                <div class="card p-5 text-sm text-muted">No answers yet. Be the first to help.</div>
              }
            </section>

            @if (auth.isAuthenticated()) {
              <form class="card mt-5 p-5" (ngSubmit)="postAnswer()">
                <label class="field-label" for="answer"> Your answer </label>

                <textarea
                  id="answer"
                  name="answer"
                  class="field-area min-h-28"
                  [(ngModel)]="draft"
                  required
                  minlength="2"
                  placeholder="Share what worked for you..."
                ></textarea>

                @if (error) {
                  <p class="mt-2 text-sm text-danger">{{ error }}</p>
                }

                <div class="mt-3 flex justify-end">
                  <button class="btn-primary" type="submit" [disabled]="busy">
                    {{ busy ? 'Posting…' : 'Post answer' }}
                  </button>
                </div>
              </form>
            } @else {
              <div class="card mt-5 p-5 text-sm text-muted">
                <a routerLink="/login" class="font-semibold text-brand"> Log in </a>
                to share an answer.
              </div>
            }
          </section>

          <aside class="card h-fit p-5">
            <p class="eyebrow">Community tip</p>
            <h3 class="mt-2 font-display font-bold">Make answers useful</h3>
            <p class="mt-2 text-sm leading-6 text-muted">
              Share your experience, explain the trade-offs, and include details that help someone
              make a decision.
            </p>
          </aside>
        </div>
      } @else {
        <div class="card p-8">
          <h1 class="text-2xl font-bold">Question not found</h1>

          <p class="mt-2 text-sm text-muted">
            {{ data.error() || 'This question may have been removed.' }}
          </p>

          <a routerLink="/" class="btn-primary mt-5"> Back to feed </a>
        </div>
      }
    </main>
  `,
})
export class PostComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly data = inject(DataService);
  readonly auth = inject(AuthService);

  readonly question = computed(() => {
    const post = this.data.currentPost();
    return post ? this.data.toQuestion(post) : null;
  });

  draft = '';
  error = '';
  busy = false;
  reacting = false;
  deleting = false;

  private postId = '';

  ngOnInit(): void {
    this.postId = this.route.snapshot.paramMap.get('id') ?? '';

    if (!this.postId) {
      this.error = 'Invalid question.';
      return;
    }

    void this.data.loadPost(this.postId);
  }

  async postAnswer(): Promise<void> {
    if (this.draft.trim().length < 2 || this.busy) {
      return;
    }

    this.busy = true;
    this.error = '';

    try {
      await this.data.createComment(this.postId, this.draft.trim());

      this.draft = '';
    } catch (error) {
      this.error = this.message(error, 'Your answer could not be posted.');
    } finally {
      this.busy = false;
    }
  }

  react(): void {
    if (this.reacting) return;

    this.reacting = true;
    this.error = '';

    this.data.reactToPost(this.postId).subscribe({
      next: () => {
        void this.data.loadPost(this.postId);
      },
      error: error => {
        this.error = this.message(error, 'Reaction failed.');
        this.reacting = false;
      },
      complete: () => {
        this.reacting = false;
      },
    });
  }

  reactComment(comment: ApiComment): void {
    const id = String(comment._id ?? comment.id ?? '');

    if (!id) return;

    this.data.reactToComment(id).subscribe({
      next: () => {
        void this.data.loadPost(this.postId);
      },
      error: error => {
        this.error = this.message(error, 'Reaction failed.');
      },
    });
  }

  deletePost(): void {
    if (this.deleting || !this.postId) return;

    if (!confirm('Delete this question?')) return;

    this.deleting = true;
    this.error = '';

    this.data.deletePost(this.postId).subscribe({
      next: () => {
        void this.router.navigate(['/']);
      },
      error: error => {
        this.error = this.message(error, 'Could not delete this question.');
        this.deleting = false;
      },
    });
  }

  deleteComment(comment: ApiComment): void {
    const id = String(comment._id ?? comment.id ?? '');

    if (!id || !confirm('Delete this answer?')) return;

    this.data.deleteComment(id).subscribe({
      next: () => {
        void this.data.loadPost(this.postId);
      },
      error: error => {
        this.error = this.message(error, 'Could not delete this answer.');
      },
    });
  }

  authorName(comment: ApiComment): string {
    return typeof comment.author === 'string'
      ? comment.author
      : (comment.author?.name ?? comment.authorName ?? 'Community member');
  }

  initials(name: string): string {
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

  isImages(value: unknown): value is string[] {
    return Array.isArray(value) && value.every(item => typeof item === 'string');
  }

  private message(error: unknown, fallback: string): string {
    const value = error as {
      error?: { message?: string };
      message?: string;
    };

    return value.error?.message ?? value.message ?? fallback;
  }
}
