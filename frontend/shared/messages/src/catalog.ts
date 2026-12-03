/*
 * Every word of the UI, in English: Mocha Habits' own en-US files, for the
 * namespaces this demo's pages use. One file per namespace in ./catalog.
 * The app has a single language, so these are a message catalog read by
 * ./use-t.ts, with no i18n library.
 */
import auth from './catalog/auth.json' with { type: 'json' }
import common from './catalog/common.json' with { type: 'json' }
import components from './catalog/components.json' with { type: 'json' }
import errors from './catalog/errors.json' with { type: 'json' }
import goals from './catalog/goals.json' with { type: 'json' }
import home from './catalog/home.json' with { type: 'json' }
import onboarding from './catalog/onboarding.json' with { type: 'json' }
import profile from './catalog/profile.json' with { type: 'json' }

export const catalog = { auth, common, components, errors, goals, home, onboarding, profile }

export type Catalog = typeof catalog
export type Namespace = keyof Catalog

/** Locale for dates, numbers and plural rules. */
export const LOCALE = 'en-US'
