// From Mocha Habits (frontend/src/components/responsive-classes.ts)
/*
 * Phone fixes for design-system layouts the app uses on every list page.
 * The design system lays these out for wide screens only.
 */

/**
 * The table scrolls sideways inside its own box, and the pagination footer
 * (a single no-wrap row) wraps instead of widening the page.
 */
export const DATAGRID_CLASS =
  'overflow-x-auto max-sm:[&_.border-t.py-3>div]:flex-wrap max-sm:[&_.border-t.py-3>div]:justify-center'

/**
 * On phones the search goes full width on its own line and the filters wrap
 * in a row below it, instead of a column squeezed beside the search.
 */
export const FILTER_BAR_CLASS =
  'max-sm:flex-col-reverse max-sm:items-stretch max-sm:[&>div:first-child]:flex-row max-sm:[&>div:last-child]:self-stretch'

/**
 * On phones a centered modal becomes a bottom sheet: pinned to the bottom edge,
 * full width, rounded on top only, sliding up instead of zooming in. The
 * `--tw-enter-*` variables are the ones `animate-in` from tw-animate-css reads.
 */
export const SHEET_ON_PHONE_CLASS = [
  'max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:w-full max-sm:max-w-none',
  'max-sm:translate-x-0 max-sm:translate-y-0',
  'max-sm:rounded-b-none max-sm:rounded-t-[20px] max-sm:border-b-0',
  'max-sm:max-h-[92dvh] max-sm:pb-[env(safe-area-inset-bottom)]',
  'max-sm:data-[state=open]:[--tw-enter-scale:1] max-sm:data-[state=open]:[--tw-enter-translate-y:2rem]',
  'max-sm:data-[state=closed]:[--tw-exit-scale:1] max-sm:data-[state=closed]:[--tw-exit-translate-y:2rem]',
].join(' ')

/** The pull handle drawn at the top of a sheet. Only on phones. */
export const SHEET_HANDLE_CLASS =
  'mx-auto mt-2.5 -mb-1 h-1 w-10 shrink-0 rounded-full bg-outline-2 sm:hidden'
