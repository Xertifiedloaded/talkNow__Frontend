import { HttpInterceptorFn } from '@angular/common/http';

const TOKEN_KEY = 'whatnow_access_token';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (
    request.url.includes('/auth/login') ||
    request.url.includes('/auth/register') ||
    request.url.includes('/auth/google')
  ) {
    return next(request);
  }

  const token = typeof localStorage === 'undefined' ? null : localStorage.getItem(TOKEN_KEY);
  if (!token) return next(request);

  return next(
    request.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};
