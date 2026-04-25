import { InjectionToken } from '@angular/core';
import { FlowtrackApi } from './flowtrack-api.types';

export const FLOWTRACK_API = new InjectionToken<FlowtrackApi>('FLOWTRACK_API');
