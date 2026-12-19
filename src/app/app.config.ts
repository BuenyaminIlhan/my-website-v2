import { ApplicationConfig } from '@angular/core';
import { provideClientHydration, withEventReplay, withIncrementalHydration } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { provideAnchorOffset } from './shell/anchor-offset';
import { provideFocusOnPageChange } from './shell/page-focus';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'top' }),
    ),
    provideAnchorOffset(),
    provideFocusOnPageChange(),
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
  ],
};
