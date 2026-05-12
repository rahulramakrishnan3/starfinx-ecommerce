import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthSession } from '../models/user.model';
import { StorageService } from '../services/storage.service';
import { STORAGE_KEYS } from '../utils/storage-keys';

export const authTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const storage = inject(StorageService);
  const session = storage.getJson<AuthSession | null>(STORAGE_KEYS.authSession, null);

  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: {
        Authorization: `Bearer ${session.token}`,
      },
    }),
  );
};
