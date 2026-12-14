import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401 && auth.token()) {
          auth.expireSession();
          const currentUrl = router.url;
          if (!currentUrl.startsWith('/login') && !currentUrl.startsWith('/register')) {
            void router.navigate(['/login'], {
              queryParams: { returnUrl: currentUrl, reason: 'session-expired' },
            });
          }
        }
      }
      return throwError(() => error);
    }),
  );
};
