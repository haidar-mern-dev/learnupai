import { bootstrapApplication } from '@angular/platform-browser';
import * as Sentry from '@sentry/angular';
import posthog from 'posthog-js';

import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

Sentry.init({
  dsn: 'https://4d8e9e1db304f1a0750ca4f7f3333096@o4508827757969408.ingest.us.sentry.io/4508852216922112',
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration({
      maskAllText: false,
      blockAllMedia: false,
    }),
  ],
  // Tracing
  tracesSampleRate: 1.0, //  Capture 100% of the transactions
  // Set 'tracePropagationTargets' to control for which URLs distributed tracing should be enabled
  tracePropagationTargets: [
    'localhost',
    /^https:\/\/devapi\.learnupai\.io\/api.*/,
  ],
  // Session Replay
  replaysSessionSampleRate: 0.1, // This sets the sample rate at 10%. You may want to change it to 100% while in development and then sample at a lower rate in production.
  replaysOnErrorSampleRate: 1.0, // If you're not already sampling the entire session, change the sample rate to 100% when sampling sessions where errors occur.
});

posthog.init('phc_qzqqbfTrfT0JGbmtsiPtH6gXvaDeXd2Xn5PRo2opx7r', {
  api_host: 'https://us.i.posthog.com', // Change if self-hosted
});

bootstrapApplication(AppComponent, appConfig).catch((err) =>
  console.error(err)
);
