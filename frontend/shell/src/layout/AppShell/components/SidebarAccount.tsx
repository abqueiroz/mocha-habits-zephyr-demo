import { Button, Tooltip, Typography, useSidebar } from '@mocha/design-system'
import { HelpCircle, LogOut, Moon, Settings, Sun } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useMutation } from '@tanstack/react-query'
import { logout, queryClient, SESSION_KEY, useSessionUser } from '@mocha-demo/api-client'
import { useT } from '@mocha-demo/messages'
import { openOnboardingTour, useThemeMode } from '@mocha-demo/state'
import { UserAvatar } from '@mocha-demo/ui'

/** The sidebar's footer: who is signed in, the tour, theme, settings and sign out. */
export function SidebarAccount() {
  const user = useSessionUser()
  const navigate = useNavigate()
  const { setOpenMobile } = useSidebar()
  const { resolvedTheme, toggleTheme } = useThemeMode()
  const t = useT('common')
  const leave = useMutation({
    mutationFn: logout,
    // Signed out here even if the API couldn't be reached: the token is gone.
    onSettled: () => {
      queryClient.clear()
      queryClient.setQueryData(SESSION_KEY, null)
      navigate('/login')
    },
  })

  return (
    <div className="flex flex-col gap-2 p-3 group-data-[collapsible=icon]:items-center">
      <div className="flex min-w-0 items-center gap-2">
        <UserAvatar name={user.name} avatarUrl={user.avatarUrl} className="size-8" />
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <Typography as="p" variant="body-2" weight="medium" className="truncate">
            {user.name}
          </Typography>
          <Typography as="p" variant="caption" color="secondary" className="truncate">
            {user.email}
          </Typography>
        </div>
      </div>
      <div className="flex gap-1 group-data-[collapsible=icon]:flex-col">
        <Tooltip content={t('account.howItWorks')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={openOnboardingTour}
            aria-label={t('account.openTour')}
          >
            <HelpCircle aria-hidden />
          </Button>
        </Tooltip>
        <Tooltip content={resolvedTheme === 'dark' ? t('account.lightTheme') : t('account.darkTheme')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label={
              resolvedTheme === 'dark' ? t('account.useLightTheme') : t('account.useDarkTheme')
            }
          >
            {resolvedTheme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </Button>
        </Tooltip>
        <Tooltip content={t('nav.settings')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={() => {
              // Like the navigation items: on phones the menu sheet gives way to the page.
              setOpenMobile(false)
              navigate('/settings')
            }}
            aria-label={t('nav.settings')}
          >
            <Settings aria-hidden />
          </Button>
        </Tooltip>
        <Tooltip content={t('account.logout')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={() => leave.mutate()}
            aria-label={t('account.logout')}
          >
            <LogOut aria-hidden />
          </Button>
        </Tooltip>
      </div>
    </div>
  )
}
