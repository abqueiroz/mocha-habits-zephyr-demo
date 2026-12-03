import { describe, expect, it } from '@jest/globals'
import { fixedT, hasMessage, translate, useT } from './use-t'

// Keys typed as strings: these tests also cover keys the types would refuse.
const anyKey = (t: unknown) => t as (key: string, options?: Record<string, unknown>) => string

describe('translate()', () => {
  it('reads a key by its full name', () => {
    expect(translate('errors:generic')).toBe('Something went wrong. Please try again.')
    expect(translate('common:actions.cancel')).toBe('Cancel')
  })

  it('fills {{placeholders}} and formats {{n, number}}', () => {
    expect(translate('errors:shield.limitReached', { max: 3 })).toBe('You already have the maximum of 3 shields')
    expect(translate('home:today.bonusToday', { count: 1500 })).toBe('+1,500 bonus pts today')
  })

  it('leaves a placeholder that has no value as it is', () => {
    expect(translate('errors:shield.limitReached')).toBe('You already have the maximum of {{max}} shields')
  })

  it('picks the English plural form from count', () => {
    const home = anyKey(fixedT('home'))
    expect(home('page.days', { count: 0 })).toBe('0 days')
    expect(home('page.days', { count: 1 })).toBe('1 day')
    expect(home('page.days', { count: 2 })).toBe('2 days')
  })

  it('returns a list as is with returnObjects', () => {
    expect(fixedT('common')('weekdays.short', { returnObjects: true })).toEqual([
      'Sun',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ])
  })

  it('shows the key itself when it does not exist, so a typo is visible', () => {
    expect(translate('nope.missing')).toBe('nope.missing')
    expect(anyKey(fixedT('goals'))('weekdays')).toBe('weekdays')
  })
})

describe('useT()', () => {
  it('reads unprefixed keys from its namespace', () => {
    expect(anyKey(useT('components'))('pageState.retry')).toBe('Try again')
  })

  it('with several namespaces, looks a missing key up in the next ones', () => {
    const t = anyKey(useT(['goals', 'common']))
    expect(t('actions.cancel')).toBe('Cancel')
    expect(t('common:actions.cancel')).toBe('Cancel')
    expect(t('nope.missing')).toBe('nope.missing')
  })
})

describe('hasMessage()', () => {
  it('tells a message from a missing key or a group of keys', () => {
    expect(hasMessage('errors:goal.notFound')).toBe(true)
    expect(hasMessage('errors:goal')).toBe(false)
    expect(hasMessage('errors:goal.nope')).toBe(false)
  })
})
