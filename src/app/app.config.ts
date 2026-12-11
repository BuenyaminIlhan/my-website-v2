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
    // Incremental hydration: a @defer block with a hydrate trigger arrives rendered in
    // the prerendered page and loads its code only when the trigger fires (the intake
    // demo in the hero, home/sections/hero/hero.html).
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
  ],
};
