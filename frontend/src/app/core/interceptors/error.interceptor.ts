import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // Token hết hạn hoặc không hợp lệ
      if (err.status === 401 || err.status === 403) {
        // Tránh logout khi gọi /me (đang check token)
        if (!req.url.includes('/auth/me')) {
          authService.logout();
        }
      }

      // Trích message lỗi từ backend
      const message =
        err.error?.error?.message ||
        err.error?.message ||
        err.message ||
        'Có lỗi xảy ra';

      return throwError(() => ({ ...err, displayMessage: message }));
    })
  );
};