import { inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { from, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { TenantConfigService } from '../services/tenant-config.service';

// In SSR mode config() is already set synchronously before routing — isReady()
// is true and the sync boolean path is taken.
// In ng-serve (SPA) mode the config is fetched asynchronously, so the guard
// returns an Observable backed by TenantConfigService.ready (a Promise that
// resolves once GET /storefront/config completes).  The router waits for the
// Observable before committing to any route bundle.
function waitAndMatch(businessType: string): boolean | Observable<boolean> {
  const svc = inject(TenantConfigService);
  if (svc.isReady()) {
    return svc.config()?.businessType === businessType ?? false;
  }
  return from(svc.ready).pipe(
    map(() => svc.config()?.businessType === businessType ?? false),
  );
}

export const isRestaurantTenant: CanMatchFn = () => waitAndMatch('restaurant');
export const isRetailTenant: CanMatchFn = () => waitAndMatch('retail');
export const isServiceTenant: CanMatchFn = () => waitAndMatch('service');
