import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="page-wrap flex min-h-[65vh] max-w-3xl flex-col justify-center py-16">
      <div
        class="font-display text-8xl font-bold leading-none tracking-tight text-brand sm:text-9xl"
      >
        404
      </div>
      <h1 class="mt-5 text-3xl font-bold sm:text-4xl">We couldn’t find that page</h1>
      <p class="mt-3 max-w-xl text-base leading-7 text-muted">
        The question may have been deleted, or the link may be wrong. The feed has the latest
        questions.
      </p>
      <div class="mt-7 flex flex-wrap gap-3">
        <a routerLink="/" class="btn-primary">Back to the feed</a
        ><a routerLink="/ask" class="btn-secondary">Ask a question</a>
      </div>
    </main>
  `,
})
export class NotFoundComponent {}
