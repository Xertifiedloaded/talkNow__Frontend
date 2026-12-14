import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="overflow-hidden">
      <section class="relative isolate bg-white">
        <div
          class="pointer-events-none absolute -right-32 -top-36 -z-10 size-[34rem] rounded-full bg-brand-soft/70 blur-3xl"
        ></div>
        <div
          class="page-wrap grid min-h-[650px] items-center gap-12 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-24"
        >
          <div class="max-w-2xl">
            <span
              class="eyebrow inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-2"
              ><span class="size-2 rounded-full bg-brand"></span> A community for life's next
              steps</span
            >
            <h1
              class="mt-7 text-5xl font-bold leading-[1.06] tracking-tight text-ink sm:text-6xl lg:text-7xl"
            >
              When you're stuck, <span class="text-brand">start here.</span>
            </h1>
            <p class="mt-6 max-w-xl text-lg leading-8 text-ink-soft">
              Real questions. Honest experiences. Practical answers from people who have been where
              you are.
            </p>
            <div class="mt-9 flex flex-wrap gap-3">
              <a routerLink="/register" class="btn-primary min-h-13 px-7"
                >Join the community <span aria-hidden="true">↗</span></a
              >
              <a routerLink="/community" class="btn-secondary min-h-13 px-7">Explore questions</a>
            </div>
            <div class="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-muted">
              <span class="inline-flex items-center gap-2"
                ><span class="text-brand">✓</span> Ask without judgment</span
              >
              <span class="inline-flex items-center gap-2"
                ><span class="text-brand">✓</span> Learn from real experiences</span
              >
            </div>
          </div>
          <div class="relative mx-auto w-full max-w-xl">
            <div class="absolute -inset-5 -rotate-3 rounded-[2rem] bg-brand-soft/80"></div>
            <div class="relative rounded-panel border border-line bg-white p-5 shadow-card sm:p-7">
              <div class="flex items-center justify-between border-b border-line pb-5">
                <div class="flex items-center gap-3">
                  <span
                    class="grid size-10 place-items-center rounded-xl bg-brand text-lg font-bold text-white"
                    >W</span
                  >
                  <div>
                    <p class="font-display font-bold text-ink">WhatNow community</p>
                    <p class="text-xs text-muted">A little help goes a long way</p>
                  </div>
                </div>
                <span class="chip">Community</span>
              </div>
              <div class="py-6">
                <p class="eyebrow">A question worth asking</p>
                <h2 class="mt-3 text-2xl font-bold leading-snug text-ink sm:text-3xl">
                  How do you figure out your next move when everything feels uncertain?
                </h2>
                <p class="mt-3 text-sm leading-6 text-muted">
                  Sometimes the best way forward starts with hearing how someone else found theirs.
                </p>
              </div>
              <div class="space-y-3">
                <div class="rounded-card border border-line bg-canvas p-4">
                  <div class="flex items-center gap-3">
                    <span
                      class="grid size-9 place-items-center rounded-full bg-[#FCE8D8] text-xs font-bold text-[#98532B]"
                      >AM</span
                    >
                    <div>
                      <p class="text-sm font-bold text-ink">A member's perspective</p>
                      <p class="text-xs text-muted">Shared from experience</p>
                    </div>
                  </div>
                  <p class="mt-3 text-sm leading-6 text-ink-soft">
                    Start by identifying one small thing you can control. You don't need the whole
                    plan to take the first step.
                  </p>
                </div>
                <div
                  class="flex items-center justify-between px-1 pt-1 text-xs font-semibold text-muted"
                >
                  <span>Thoughtful conversations</span
                  ><span class="text-brand">Open to everyone ↗</span>
                </div>
              </div>
            </div>
            <div
              class="absolute -bottom-7 -left-7 hidden rounded-card border border-line bg-white p-4 shadow-card sm:block"
            >
              <p class="text-xs font-semibold text-muted">Your voice matters</p>
              <p class="mt-1 font-display text-lg font-bold text-brand">Ask. Share. Grow.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="page-wrap py-20 sm:py-24">
        <div class="mx-auto max-w-2xl text-center">
          <p class="eyebrow">How WhatNow works</p>
          <h2 class="mt-3 text-3xl font-bold text-ink sm:text-4xl">
            A better next step starts with a conversation.
          </h2>
          <p class="mt-4 leading-7 text-muted">
            You don't have to have everything figured out. Bring your question and find people
            willing to help.
          </p>
        </div>
        <div class="mt-12 grid gap-5 md:grid-cols-3">
          <article class="card p-6">
            <span
              class="grid size-12 place-items-center rounded-xl bg-brand-soft text-2xl text-brand"
              >＋</span
            >
            <h3 class="mt-5 text-xl font-bold">Ask openly</h3>
            <p class="mt-2 text-sm leading-6 text-muted">
              Put what's on your mind into words and ask the community for perspective.
            </p>
          </article>
          <article class="card p-6">
            <span
              class="grid size-12 place-items-center rounded-xl bg-brand-soft text-2xl text-brand"
              >◎</span
            >
            <h3 class="mt-5 text-xl font-bold">Hear real stories</h3>
            <p class="mt-2 text-sm leading-6 text-muted">
              Learn from different experiences, practical advice and thoughtful conversations.
            </p>
          </article>
          <article class="card p-6">
            <span
              class="grid size-12 place-items-center rounded-xl bg-brand-soft text-2xl text-brand"
              >↗</span
            >
            <h3 class="mt-5 text-xl font-bold">Move forward</h3>
            <p class="mt-2 text-sm leading-6 text-muted">
              Take what helps, decide what works for you and make your next move.
            </p>
          </article>
        </div>
      </section>

      <section class="bg-brand py-16 text-white sm:py-20">
        <div
          class="page-wrap flex flex-col items-start justify-between gap-7 md:flex-row md:items-center"
        >
          <div class="max-w-2xl">
            <p class="text-xs font-bold uppercase tracking-[.18em] text-white/70">
              You can start right now
            </p>
            <h2 class="mt-3 text-3xl font-bold sm:text-4xl">
              Your question could be the beginning of something better.
            </h2>
            <p class="mt-3 max-w-xl leading-7 text-white/80">
              Join the conversation and help make someone's next step a little clearer.
            </p>
          </div>
          <div class="flex shrink-0 flex-wrap gap-3">
            <a
              routerLink="/register"
              class="inline-flex min-h-12 items-center rounded-control bg-white px-6 text-sm font-bold text-brand hover:bg-brand-soft"
              >Create an account</a
            ><a
              routerLink="/community"
              class="inline-flex min-h-12 items-center rounded-control border border-white/40 px-6 text-sm font-semibold text-white hover:bg-white/10"
              >Browse community</a
            >
          </div>
        </div>
      </section>
    </main>
  `,
})
export class LandingComponent {}
