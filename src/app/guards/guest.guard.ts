import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from '../store/auth-state.service';

export const guestGuard: CanActivateFn = (route) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  if (!authState.isAuthenticated()) {
    return true;
  }

  const returnUrl = route.queryParamMap.get('returnUrl') ?? '/';
  return router.parseUrl(returnUrl);
};
