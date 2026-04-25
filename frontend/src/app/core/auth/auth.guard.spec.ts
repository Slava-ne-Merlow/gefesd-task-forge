import { CanActivateFn, provideRouter, Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { FLOWTRACK_API } from '../api/api.tokens';
import { MockFlowtrackApiService } from '../api/mock-flowtrack-api.service';
import { TokenStorageService } from './token-storage.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: FLOWTRACK_API, useClass: MockFlowtrackApiService }],
    });
    TestBed.inject(TokenStorageService).clear();
  });

  it('redirects anonymous user to login', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as Parameters<CanActivateFn>[0], {} as Parameters<CanActivateFn>[1]),
    );

    expect(TestBed.inject(Router).serializeUrl(result as ReturnType<Router['createUrlTree']>)).toBe('/login');
  });

  it('allows authenticated user', () => {
    TestBed.inject(TokenStorageService).set('token');
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as Parameters<CanActivateFn>[0], {} as Parameters<CanActivateFn>[1]),
    );

    expect(result).toBe(true);
  });
});
