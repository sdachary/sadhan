import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: 'https://34247c4bee3ee1a4f2259d09d0526236@o4511755199774720.ingest.us.sentry.io/4511755228217344',
  tracesSampleRate: 0.2,
  environment: process.env.NODE_ENV,
})
