import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Observable } from 'rxjs';
import { CanMatchFn } from '@angular/router';
import { TenantConfigService } from '../services/tenant-config.service';
import { isRestaurantTenant, isRetailTenant, isServiceTenant } from './business-type.guard';

type MockConfig = { businessType: 'restaurant' | 'retail' | 'service' } | null;

function makeService(businessType: 'restaurant' | 'retail' | 'service' | null, ready = true) {
  const cfg = signal<MockConfig>(businessType ? { businessType } : null);
  return {
    service: {
      config: cfg.asReadonly(),
      isReady: signal(ready).asReadonly(),
      ready: ready ? Promise.resolve() : new Promise<void>(() => { /* never resolves in sync tests */ }),
    },
    cfgSignal: cfg,
  };
}

function runGuard(guard: CanMatchFn): boolean | Observable<boolean> {
  return TestBed.runInInjectionContext(() => guard({} as any, {} as any)) as boolean | Observable<boolean>;
}

describe('Business-type guards — sync path (config already ready)', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('isRestaurantTenant → true when businessType is restaurant', () => {
    const { service } = makeService('restaurant');
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    expect(runGuard(isRestaurantTenant)).toBeTrue();
  });

  it('isRestaurantTenant → false when businessType is retail', () => {
    const { service } = makeService('retail');
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    expect(runGuard(isRestaurantTenant)).toBeFalse();
  });

  it('isRestaurantTenant → false when businessType is service', () => {
    const { service } = makeService('service');
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    expect(runGuard(isRestaurantTenant)).toBeFalse();
  });

  it('isRetailTenant → true when businessType is retail', () => {
    const { service } = makeService('retail');
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    expect(runGuard(isRetailTenant)).toBeTrue();
  });

  it('isRetailTenant → false when businessType is restaurant', () => {
    const { service } = makeService('restaurant');
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    expect(runGuard(isRetailTenant)).toBeFalse();
  });

  it('isServiceTenant → true when businessType is service', () => {
    const { service } = makeService('service');
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    expect(runGuard(isServiceTenant)).toBeTrue();
  });

  it('isServiceTenant → false when businessType is restaurant', () => {
    const { service } = makeService('restaurant');
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    expect(runGuard(isServiceTenant)).toBeFalse();
  });

  it('isServiceTenant → false when businessType is retail', () => {
    const { service } = makeService('retail');
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    expect(runGuard(isServiceTenant)).toBeFalse();
  });
});

describe('Business-type guards — async path (config not yet loaded)', () => {
  afterEach(() => TestBed.resetTestingModule());

  // Key behavior change: when config is still loading, guards return an Observable
  // (backed by svc.ready Promise) instead of immediately returning true for
  // restaurant — which was the root cause of retail/service showing restaurant template.
  it('isRestaurantTenant returns Observable (not true) when config is loading', () => {
    const { service } = makeService(null, false);
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    const result = runGuard(isRestaurantTenant);
    expect(typeof result === 'boolean').toBeFalse();
    expect(result instanceof Observable).toBeTrue();
  });

  it('isRetailTenant returns Observable when config is loading', () => {
    const { service } = makeService(null, false);
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    const result = runGuard(isRetailTenant);
    expect(result instanceof Observable).toBeTrue();
  });

  it('isServiceTenant returns Observable when config is loading', () => {
    const { service } = makeService(null, false);
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    const result = runGuard(isServiceTenant);
    expect(result instanceof Observable).toBeTrue();
  });

  it('isRetailTenant Observable resolves true when ready Promise resolves with retail config', async () => {
    let resolveReady!: () => void;
    const readyPromise = new Promise<void>(resolve => { resolveReady = resolve; });
    const cfg = signal<MockConfig>({ businessType: 'retail' });
    const service = {
      config: cfg.asReadonly(),
      isReady: signal(false).asReadonly(),
      ready: readyPromise,
    };
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    const result = runGuard(isRetailTenant) as Observable<boolean>;
    let resolved: boolean | undefined;
    result.subscribe(v => (resolved = v));
    expect(resolved).toBeUndefined();
    resolveReady();
    await readyPromise;
    await Promise.resolve();
    expect(resolved).toBeTrue();
  });

  it('isRestaurantTenant Observable resolves false when ready resolves with retail config', async () => {
    let resolveReady!: () => void;
    const readyPromise = new Promise<void>(resolve => { resolveReady = resolve; });
    const cfg = signal<MockConfig>({ businessType: 'retail' });
    const service = {
      config: cfg.asReadonly(),
      isReady: signal(false).asReadonly(),
      ready: readyPromise,
    };
    TestBed.configureTestingModule({ providers: [{ provide: TenantConfigService, useValue: service }] });
    const result = runGuard(isRestaurantTenant) as Observable<boolean>;
    let resolved: boolean | undefined;
    result.subscribe(v => (resolved = v));
    resolveReady();
    await readyPromise;
    await Promise.resolve();
    expect(resolved).toBeFalse();
  });
});
