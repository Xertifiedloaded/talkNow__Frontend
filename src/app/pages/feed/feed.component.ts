
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataService } from '../../core/data.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen w-full min-w-0 bg-white py-6 sm:py-8 lg:py-10">
      <div class="mx-auto w-full max-w-7xl min-w-0 px-4 sm:px-6 lg:px-8">
        <!-- Introduction -->
        <section
          class="mb-6 flex min-w-0 flex-col gap-5 rounded-panel border border-[#dce5de] bg-white p-5 sm:p-7 lg:mb-8 lg:flex-row lg:items-center lg:justify-between lg:p-8"
        >
          <div class="min-w-0 max-w-2xl">
            <span
              class="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-bold tracking-wide text-brand-dark"
            >
              WHATNOW COMMUNITY
            </span>

            <h1 class="mt-3 text-2xl font-bold leading-tight text-ink sm:text-3xl lg:text-4xl">
              Stuck on what to do next?
            </h1>

            <p class="mt-3 max-w-xl text-sm leading-6 text-ink-soft sm:text-base">
              Ask, or help someone who’s been where you are. Real answers, practical experience,
              and room for plain talk.
            </p>
          </div>

          <div class="flex shrink-0 flex-wrap gap-3">
            <a
              routerLink="/ask"
              class="inline-flex min-h-11 items-center justify-center rounded-control bg-brand px-5 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              Ask a question <span class="ml-2">↗</span>
            </a>

            <a
              href="#questions"
              class="inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:bg-canvas"
            >
              Browse questions
            </a>
          </div>
        </section>

        <nav class="mb-6 min-w-0 lg:hidden" aria-label="Question categories">
          <p class="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
            Browse categories
          </p>

          <div class="flex min-w-0 gap-2 overflow-x-auto pb-3">
            @for (category of categories(); track category) {
              <button
                type="button"
                (click)="selectCategory(category)"
                class="min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-xs font-semibold transition"
                [class.border-brand]="activeCategory() === category"
                [class.bg-brand-soft]="activeCategory() === category"
                [class.text-brand-dark]="activeCategory() === category"
                [class.border-line]="activeCategory() !== category"
                [class.bg-white]="activeCategory() !== category"
                [class.text-muted]="activeCategory() !== category"
              >
                {{ category === 'All' ? 'All questions' : category }}
              </button>
            }
          </div>
        </nav>

        <!-- Main content grid -->
        <div
          class="grid w-full min-w-0 grid-cols-1 gap-6 lg:grid-cols-[180px_minmax(0,1fr)_260px] lg:gap-7"
        >
          <!-- Desktop category sidebar -->
          <aside class="hidden min-w-0 lg:block">
            <div class="sticky top-6">
              <p class="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-muted">
                Categories
              </p>

              <nav class="space-y-1" aria-label="Question categories">
                @for (category of categories(); track category) {
                  <button
                    type="button"
                    (click)="selectCategory(category)"
                    class="flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm font-semibold transition"
                    [class.bg-brand-soft]="activeCategory() === category"
                    [class.text-brand-dark]="activeCategory() === category"
                    [class.text-ink-soft]="activeCategory() !== category"
                    [class.hover:bg-canvas]="activeCategory() !== category"
                  >
                    {{ category === 'All' ? 'All questions' : category }}
                  </button>
                }
              </nav>
            </div>
          </aside>

          <!-- Questions feed -->
          <section id="questions" class="min-w-0">
            <header class="mb-5 flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div class="min-w-0">
                <p class="eyebrow">Community knowledge</p>

                <h2 class="mt-1 text-2xl font-bold text-ink sm:text-3xl">
                  Latest questions
                </h2>

                <p class="mt-1 text-sm text-muted">
                  Discover questions and share what you know.
                </p>
              </div>

              <label class="relative block w-full min-w-0 sm:w-60 sm:shrink-0">
                <span class="sr-only">Search questions</span>

                <input
                  class="field w-full min-w-0 pl-10"
                  placeholder="Search questions..."
                  [value]="search()"
                  (input)="onSearchChange($any($event.target).value)"
                  (keyup.enter)="reload()"
                />

                <span class="absolute left-3.5 top-2.5 text-muted">⌕</span>
              </label>
            </header>

            @if (data.error()) {
              <div class="card mb-4 min-w-0 p-4 text-sm text-danger">
                {{ data.error() }}

                <button class="ml-2 font-semibold text-brand" (click)="reload()">
                  Retry
                </button>
              </div>
            }

            @if (data.loading()) {
              <div class="card p-8 text-center text-sm text-muted">
                Loading community questions…
              </div>
            } @else {
              <div class="min-w-0 space-y-4">
                @for (question of visibleQuestions(); track question.id) {
                  <article
                    class="card min-w-0 overflow-hidden p-4 transition hover:border-brand/30 sm:p-5"
                  >
                    <div class="mb-3 flex min-w-0 flex-wrap items-center justify-between gap-2">
                      <span class="chip">{{ question.category }}</span>

                      <span class="text-xs font-medium text-muted">
                        {{ question.when }}
                      </span>
                    </div>

                    <a
                      [routerLink]="['/questions', question.id]"
                      class="block break-words text-lg font-bold leading-snug text-ink transition hover:text-brand sm:text-xl"
                    >
                      {{ question.title }}
                    </a>

                    <p class="mt-2 break-words text-sm leading-6 text-ink-soft">
                      {{ question.excerpt }}
                    </p>

                    <div
                      class="mt-4 flex min-w-0 flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                    >
                      <div class="flex min-w-0 items-center gap-2.5">
                        <span
                          class="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand-dark"
                        >
                          {{ question.initials }}
                        </span>

                        <span class="min-w-0 break-words text-sm font-semibold text-ink">
                          {{ question.author }}
                        </span>
                      </div>

                      <div
                        class="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-muted"
                      >
                        <span>◌ {{ question.answers }} answers</span>
                        <span>♡ {{ question.helpful }} helpful</span>

                        <a
                          [routerLink]="['/questions', question.id]"
                          class="font-semibold text-brand"
                        >
                          Read more →
                        </a>
                      </div>
                    </div>
                  </article>
                } @empty {
                  <div class="card p-8 text-center">
                    <p class="font-semibold text-ink">No questions found</p>

                    <p class="mt-1 text-sm text-muted">
                      Try another search or category.
                    </p>
                  </div>
                }
              </div>

              @if (visibleQuestions().length < filtered().length) {
                <div class="mt-6 flex justify-center">
                  <button
                    type="button"
                    (click)="showMore()"
                    class="inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:bg-brand-soft"
                  >
                    Show more questions
                  </button>
                </div>
              }
            }
          </section>

          <!-- Right information sidebar -->
          <aside class="min-w-0 space-y-4">
            <div class="card min-w-0 p-5">
              <p class="eyebrow">Your next step</p>

              <h3 class="mt-2 text-xl font-bold text-ink">
                Not sure what to do next?
              </h3>

              <p class="mt-2 text-sm leading-6 text-muted">
                Describe where you’re stuck. Members who have been there will share what worked
                for them.
              </p>

              <a routerLink="/ask" class="btn-primary mt-4 w-full">
                Ask the community
              </a>
            </div>

            <div class="min-w-0 rounded-card border border-brand/15 bg-brand-pale p-5">
              <h3 class="font-display text-base font-bold text-ink">
                House rules
              </h3>

              <p class="mt-2 text-sm leading-6 text-ink-soft">
                Disagree as hard as you like. Harassment, hate, threats, doxxing, spam and scams
                are not welcome. Pidgin, slang and plain talk are welcome.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  `,
})
export class FeedComponent implements OnInit {
  readonly data = inject(DataService);

  readonly activeCategory = signal('All');
  readonly search = signal('');
  readonly visibleCount = signal(5);

  readonly categories = computed(() => [
    'All',
    ...this.data.categories.filter(category => category !== 'All'),
  ]);

  readonly filtered = computed(() =>
    this.data
      .questions()
      .filter(
        question =>
          (this.activeCategory() === 'All' ||
            question.category === this.activeCategory()) &&
          (question.title + ' ' + question.excerpt)
            .toLowerCase()
            .includes(this.search().toLowerCase()),
      ),
  );

  readonly visibleQuestions = computed(() =>
    this.filtered().slice(0, this.visibleCount()),
  );

  ngOnInit(): void {
    void this.reload();
  }

  selectCategory(category: string): void {
    this.activeCategory.set(category);
    this.visibleCount.set(5);
    void this.reload();
  }

  onSearchChange(value: string): void {
    this.search.set(value);
    this.visibleCount.set(5);
  }

  showMore(): void {
    this.visibleCount.update(count => count + 5);
  }

  reload(): Promise<void> {
    this.visibleCount.set(5);

    return this.data.loadFeed({
      search: this.search(),
      category: this.activeCategory(),
    });
  }
}
