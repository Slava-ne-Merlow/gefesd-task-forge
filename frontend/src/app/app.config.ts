import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { routes } from './app.routes';
import { FLOWTRACK_API } from './core/api/api.tokens';
import { FlowtrackApiService } from './core/api/flowtrack-api.service';
import { MockFlowtrackApiService } from './core/api/mock-flowtrack-api.service';
import { environment } from '../environments/environment';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideTaiga({ scrollbars: 'native' }),
    {
      provide: FLOWTRACK_API,
      useClass: environment.useMockApi ? MockFlowtrackApiService : FlowtrackApiService,
    },
  ],
};
