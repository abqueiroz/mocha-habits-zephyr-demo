/**
 * The app-level components over the design system, as the pages use them.
 */
import { jest } from '@jest/globals'
import { API, fixtures, nock, renderPage, setupPageTests } from '@mocha-demo/testing'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { Period } from '@mocha-demo/api-types'
import { CopyId } from './copy-id'
import { DeleteDialog } from './delete-dialog'
import { FilterOptions } from './filter-options'
import { FormDialog, FormDialogBody, FormDialogFooter } from './form-dialog'
import { PageHeader } from './page-header'
import { PeriodFields } from './period-fields'
import { SessionGate } from './session-gate'
import { UserAvatar } from './user-avatar'

setupPageTests()

describe('<UserAvatar>', () => {
  it('shows the initials when there is no photo', () => {
    render(<UserAvatar name="Arthur Queiroz" />)
    expect(screen.getByText(/^A/)).toBeInTheDocument()
  })
})

describe('<FilterOptions>', () => {
  it('marks the chosen option, and picks another', async () => {
    const onSelect = jest.fn()
    const onClose = jest.fn()
    render(
      <FilterOptions
        options={[
          { value: 'all', label: 'All' },
          { value: 'daily', label: 'Daily' },
        ]}
        value="all"
        onSelect={onSelect}
        onClose={onClose}
      />,
    )

    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Daily' }))

    expect(onSelect).toHaveBeenCalledWith('daily')
    expect(onClose).toHaveBeenCalled()
  })

  it('says so when there is nothing to pick', () => {
    render(<FilterOptions options={[]} value={null} onSelect={() => {}} onClose={() => {}} emptyLabel="No goals" />)
    expect(screen.getByText('No goals')).toBeInTheDocument()
  })
})

describe('<DeleteDialog>', () => {
  it('asks before deleting, and confirms or cancels', async () => {
    const onConfirm = jest.fn()
    const onOpenChange = jest.fn()
    renderPage(
      <DeleteDialog
        open
        onOpenChange={onOpenChange}
        title="Delete goal?"
        description="Its history goes too."
        confirmLabel="Delete"
        onConfirm={onConfirm}
      />,
    )
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByText('Its history goes too.')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})

describe('<FormDialog>', () => {
  it('shows a titled form with its body and footer', async () => {
    renderPage(
      <FormDialog open onOpenChange={() => {}} title="New goal" description="The essentials">
        <FormDialogBody>
          <label>
            Title <input />
          </label>
        </FormDialogBody>
        <FormDialogFooter leading={<span>Step 1</span>}>
          <button type="submit">Create</button>
        </FormDialogFooter>
      </FormDialog>,
    )
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByRole('heading', { name: 'New goal' })).toBeInTheDocument()
    expect(within(dialog).getByText('The essentials')).toBeInTheDocument()
    expect(within(dialog).getByRole('textbox', { name: 'Title' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Create' })).toBeInTheDocument()
  })
})

describe('<PeriodFields>', () => {
  function Harness({ onChange }: { onChange: (value: { period: Period; target: number }) => void }) {
    const [value, setValue] = useState<{ period: Period; target: number }>({ period: 'daily', target: 1 })
    return (
      <PeriodFields
        {...value}
        onChange={(next) => {
          setValue(next)
          onChange(next)
        }}
      />
    )
  }

  it('asks how many times only for weekly and monthly goals, capped per period', async () => {
    const onChange = jest.fn()
    renderPage(<Harness onChange={onChange} />)

    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Select Weekly' }))

    expect(onChange).toHaveBeenLastCalledWith({ period: 'weekly', target: 1 })
    const times = screen.getByRole('spinbutton', { name: 'Times per week' })
    expect(times).toHaveAttribute('max', '7')
  })

  it('shows the period as text when it cannot change', () => {
    renderPage(<PeriodFields period="monthly" target={2} disabled onChange={() => {}} />)
    expect(screen.getByText('Monthly')).toBeInTheDocument()
  })
})

describe('<CopyId>', () => {
  it('copies the id and confirms it', async () => {
    const { user } = renderPage(<CopyId value="DZVW8ZYQLP" />)

    await user.click(screen.getByRole('button', { name: 'Copy ID DZVW8ZYQLP' }))

    expect(await screen.findByText('ID copied')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe('DZVW8ZYQLP')
  })
})

describe('<SessionGate>', () => {
  it('waits for the session, then shows the app', async () => {
    renderPage(
      <SessionGate>
        <p>The app</p>
      </SessionGate>,
      { session: false },
    )

    expect(await screen.findByText('The app')).toBeInTheDocument()
  })

  it('offers a retry when the API is down', async () => {
    nock.cleanAll()
    nock(API).get('/api/auth/me').replyWithError('connect ECONNREFUSED')
    nock(API).get('/api/auth/me').reply(200, fixtures.me)
    const { user } = renderPage(
      <SessionGate>
        <p>The app</p>
      </SessionGate>,
      { session: false },
    )

    await user.click(await screen.findByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(screen.getByText('The app')).toBeInTheDocument())
  })
})

describe('<PageHeader>', () => {
  it('shows the page title, its description and actions', () => {
    renderPage(<PageHeader title="Goals" description="Manage your goals" actions={<button>New goal</button>} />)

    expect(screen.getByRole('heading', { name: 'Goals' })).toBeInTheDocument()
    expect(screen.getByText('Manage your goals')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New goal' })).toBeInTheDocument()
  })
})
