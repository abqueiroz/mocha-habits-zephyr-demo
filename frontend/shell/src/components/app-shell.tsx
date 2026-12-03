import {
  Avatar,
  AvatarFallback,
  Button,
  SidebarNav,
  Tooltip,
  Typography,
  useSidebar,
  type MenuGroupType,
} from '@mocha/design-system'
import { useMe } from '@mocha-demo/api-client'
import { common } from '@mocha-demo/i18n'
import { languageAtom, LANGUAGES, resolvedThemeAtom, themePreferenceAtom } from '@mocha-demo/state'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { ChartColumn, House, ListChecks, Moon, Settings, Sun, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { matchPath, NavLink, Outlet, useLocation, useNavigate } from 'react-router'

const NAVIGATION = [
  { id: 'home', path: '/', icon: House, end: true },
  { id: 'goals', path: '/goals', icon: ListChecks, end: false },
  { id: 'performance', path: '/performance', icon: ChartColumn, end: false },
  { id: 'settings', path: '/settings', icon: Settings, end: false },
] as const satisfies ReadonlyArray<{ id: string; path: string; icon: LucideIcon; end: boolean }>

/** The document title follows the page: "Metas · Mocha". */
function useDocumentTitle(pathname: string) {
  const t = common.useT()
  const current = NAVIGATION.find(({ path, end }) => matchPath({ path, end }, pathname))
  const page = current ? t(`nav.${current.id}`) : null
  const appName = t('appName')
  useEffect(() => {
    document.title = page ? `${page} · ${appName}` : appName
  }, [page, appName])
}

/** Mocha's LanguageSwitch: two languages, so one tap toggles. Writes the Jotai atom. */
function LanguageSwitch() {
  const t = common.useT()
  const [language, setLanguage] = useAtom(languageAtom)
  const next = LANGUAGES.find((item) => item !== language) ?? LANGUAGES[0]
  const label = t('language.switchTo', { language: t(`language.${next}`) })
  return (
    <Tooltip content={label}>
      <Button variant="text" size="icon-sm" onClick={() => setLanguage(next)} aria-label={label} lang={next}>
        <span className="text-xs font-semibold tracking-wide">{t(`language.short.${language}`)}</span>
      </Button>
    </Tooltip>
  )
}

function ThemeSwitch() {
  const t = common.useT()
  const resolved = useAtomValue(resolvedThemeAtom)
  const setPreference = useSetAtom(themePreferenceAtom)
  const label = resolved === 'dark' ? t('account.lightTheme') : t('account.darkTheme')
  return (
    <Tooltip content={label}>
      <Button
        variant="text"
        size="icon-sm"
        onClick={() => setPreference(resolved === 'dark' ? 'light' : 'dark')}
        aria-label={label}
      >
        {resolved === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
      </Button>
    </Tooltip>
  )
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function SidebarAccount() {
  const { data: me } = useMe()
  const navigate = useNavigate()
  const { setOpenMobile } = useSidebar()
  const t = common.useT()
  return (
    <div className="flex flex-col gap-2 p-3 group-data-[collapsible=icon]:items-center">
      <div className="flex min-w-0 items-center gap-2">
        <Avatar className="size-8">
          <AvatarFallback>{initials(me?.name ?? '')}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <Typography as="p" variant="body-2" weight="medium" className="truncate">
            {me?.name}
          </Typography>
          <Typography as="p" variant="caption" color="secondary" className="truncate">
            {me?.timezone}
          </Typography>
        </div>
      </div>
      <div className="flex gap-1 group-data-[collapsible=icon]:flex-col">
        <ThemeSwitch />
        <LanguageSwitch />
        <Tooltip content={t('nav.settings')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={() => {
              setOpenMobile(false)
              void navigate('/settings')
            }}
            aria-label={t('nav.settings')}
          >
            <Settings aria-hidden />
          </Button>
        </Tooltip>
      </div>
    </div>
  )
}

/** Phone navigation: Mocha's bottom tab bar (the design system has none). */
function MobileTabBar({ pathname }: { pathname: string }) {
  const t = common.useT()
  return (
    <nav
      aria-label={t('nav.main')}
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-outline-1 bg-surface-1/95 pb-safe backdrop-blur-md md:hidden dark:bg-[var(--color-surface-canvas)]/95"
    >
      {NAVIGATION.map(({ id, path, icon: Icon, end }) => {
        const active = Boolean(matchPath({ path, end }, pathname))
        return (
          <NavLink
            key={id}
            to={path}
            end={end}
            aria-current={active ? 'page' : undefined}
            className="group/tab flex min-w-0 flex-1 flex-col items-center gap-1 pt-2 pb-1.5 text-[11px] leading-none font-medium outline-none focus-visible:ring-2 focus-visible:ring-primary-main focus-visible:ring-inset"
          >
            <span
              className={`relative flex h-7 w-12 items-center justify-center rounded-control transition-colors duration-150 ${
                active ? 'bg-primary-subtle/60 text-primary-main' : 'text-content-secondary group-active/tab:bg-action-hover'
              }`}
            >
              <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.9} aria-hidden />
            </span>
            <span className={`truncate ${active ? 'text-primary-main' : 'text-content-secondary'}`}>
              {t(id === 'settings' ? 'nav.settingsShort' : `nav.${id}`)}
            </span>
          </NavLink>
        )
      })}
    </nav>
  )
}

/** The design system's SidebarNav on wide screens, the tab bar on phones: Mocha's shell. */
export function AppShell() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const t = common.useT()
  useDocumentTitle(pathname)

  const groups = useMemo<MenuGroupType[]>(
    () => [
      {
        id: 'main',
        label: '',
        items: NAVIGATION.map(({ id, path, icon, end }) => ({
          id,
          label: t(`nav.${id}`),
          icon,
          path,
          isActive: Boolean(matchPath({ path, end }, pathname)),
          onClick: () => void navigate(path),
        })),
      },
    ],
    [navigate, pathname, t],
  )

  return (
    <div className="overflow-hidden bg-surface-2 dark:bg-[var(--color-surface-shell)] [&_main]:min-w-0 [&_main]:bg-surface-2 [&_main]:dark:bg-[var(--color-surface-shell)]">
      <SidebarNav
        collapsible="icon"
        mobileHidden
        mobileTrigger={false}
        mobileTriggerLabel={t('nav.main')}
        showRail
        defaultOpen
        triggerInMenu
        CollapseText={t('appName')}
        groups={groups}
        footer={<SidebarAccount />}
      >
        <div className="flex h-dvh w-full min-w-0 flex-col sm:p-3">
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-surface-1 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 max-md:pb-tabbar sm:rounded-[8px] sm:border sm:border-outline-1/80 sm:px-8 sm:shadow-level-2 dark:bg-[var(--color-surface-canvas)]">
            {/* Keyed by path so each page settles in when it opens. */}
            <div key={pathname} className="mx-auto max-w-[1120px] animate-page-enter">
              <Outlet />
            </div>
          </div>
        </div>
        <MobileTabBar pathname={pathname} />
      </SidebarNav>
    </div>
  )
}
