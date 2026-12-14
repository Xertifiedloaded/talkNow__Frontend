import { Routes } from '@angular/router';
import { FeedComponent } from './pages/feed/feed.component';
import { AuthComponent } from './pages/auth/auth.component';
import { AskComponent } from './pages/ask/ask.component';
import { PostComponent } from './pages/post/post.component';
import { AdminComponent } from './pages/admin/admin.component';
import { RecoveryComponent } from './pages/recovery/recovery.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { LandingComponent } from './pages/landing/landing.component';
import { adminGuard, authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent, title: 'WhatNow — Find your next step' },
  { path: 'community', component: FeedComponent, title: 'Community questions — WhatNow' },
  { path: 'feed', redirectTo: 'community', pathMatch: 'full' },
  {
    path: 'login',
    component: AuthComponent,
    canActivate: [guestGuard],
    data: { mode: 'login' },
    title: 'Log in — WhatNow',
  },
  {
    path: 'register',
    component: AuthComponent,
    canActivate: [guestGuard],
    data: { mode: 'register' },
    title: 'Create account — WhatNow',
  },
  {
    path: 'ask',
    component: AskComponent,
    canActivate: [authGuard],
    title: 'Ask a question — WhatNow',
  },
  { path: 'questions/:id', component: PostComponent, title: 'Question — WhatNow' },
  {
    path: 'forgot-password',
    component: RecoveryComponent,
    data: { mode: 'forgot' },
    title: 'Forgot password — WhatNow',
  },
  {
    path: 'reset-password',
    component: RecoveryComponent,
    data: { mode: 'reset' },
    title: 'Reset password — WhatNow',
  },
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [adminGuard],
    title: 'Admin console — WhatNow',
  },
  { path: '**', component: NotFoundComponent, title: 'Page not found — WhatNow' },
];
