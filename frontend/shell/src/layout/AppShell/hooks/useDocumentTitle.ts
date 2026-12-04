import { useEffect } from 'react'
import { matchPath } from 'react-router'
import { useT } from '@mocha-demo/messages'
import { NAVIGATION, navLabel } from '../constants'

/** Names the tab after the current page. */
export function useDocumentTitle(pathname: string) {
  const t = useT('common')
  const appName = t('appName')
  const current = NAVIGATION.find(({ path, end }) => matchPath({ path, end }, pathname))
  const page = matchPath('/settings', pathname)
    ? t('nav.settings')
    : current && navLabel(t, current.id)

  useEffect(() => {
    document.title = page ? `${page} · ${appName}` : appName
  }, [page, appName])

  useEffect(() => () => void (document.title = appName), [appName])
}
