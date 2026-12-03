// From Mocha Habits (frontend/src/components/page-header.tsx)
import { Header, type HeaderProps } from '@mocha/design-system'

/**
 * The design system's header wraps the actions under the title as soon as the
 * description's full width doesn't fit beside them. Letting the title block
 * shrink (down to 18rem) keeps the actions on the right and wraps the
 * description instead; on narrow screens they still drop below.
 */
const KEEP_ACTIONS_BESIDE_TITLE =
  '[&_.flex-wrap.justify-between>div:first-child]:flex-1 [&_.flex-wrap.justify-between>div:first-child]:basis-72'

/**
 * The page title, pinned to the top of the shell's scroll area.
 *
 * The scroll area has 24px of top padding, and a sticky element stops that far
 * below its edge. Pulling the header up into the padding (and sticking at -24px)
 * lets its background cover that strip, so content no longer shows above the title.
 * The z-index keeps positioned content (tabs, chips, bars) from painting over it.
 * Spacing below the title is padding rather than margin, so it is covered too.
 *
 * On phones navigation is the tab bar at the bottom, so the header owns the top
 * of the screen. It stops being sticky there: a pinned title plus description
 * would take a large share of a small screen while scrolling. The description
 * is clamped, so a long one never pushes the content below the fold.
 */
const PHONE_LAYOUT =
  'max-md:static max-md:mt-0 max-md:pt-1 max-md:pb-4 max-md:[&_h1]:text-[1.625rem] max-md:[&_h1+p]:line-clamp-2'

/**
 * The header needs a background to cover content scrolling under it, but it
 * must be the page's own color, or it reads as a card with no padding. The
 * design system paints it surface-1; the shell's canvas is surface-canvas in
 * the dark theme (see AppShell), so the header follows that.
 */
const CANVAS_BACKGROUND = 'bg-surface-1 dark:bg-[var(--color-surface-canvas)]'

export function PageHeader({ className, bottomBorder = true, ...props }: HeaderProps) {
  return (
    <Header
      bottomBorder={bottomBorder}
      className={['-top-6 z-20 -mt-6 mb-0 pt-6 pb-6', CANVAS_BACKGROUND, PHONE_LAYOUT, KEEP_ACTIONS_BESIDE_TITLE, className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}
