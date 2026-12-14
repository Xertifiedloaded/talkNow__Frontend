import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.user()) return true;
  if (!auth.token()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  return auth
    .loadCurrentUser()
    .pipe(
      map(user =>
        user ? true : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }),
      ),
    );
};

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.user()) {
    return auth.isAdmin()
      ? true
      : router.createUrlTree(['/'], { queryParams: { access: 'denied' } });
  }
  if (!auth.token()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  return auth
    .loadCurrentUser()
    .pipe(
      map(user =>
        user?.role === 'admin'
          ? true
          : router.createUrlTree(['/'], { queryParams: { access: 'denied' } }),
      ),
    );
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.user()) return router.createUrlTree(['/community']);
  if (!auth.token()) return true;

  return auth
    .loadCurrentUser()
    .pipe(map(user => (user ? router.createUrlTree(['/community']) : true)));
};
