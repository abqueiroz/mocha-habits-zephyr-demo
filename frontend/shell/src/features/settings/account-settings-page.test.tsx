import { API, fixtures, nock, renderPage, setupPageTests } from '@mocha-demo/testing'
import { screen, waitFor } from '@testing-library/react'
import { AccountSettingsPage } from './account-settings-page'

setupPageTests()

describe('<AccountSettingsPage>', () => {
  it('shows the name to edit and the fixed e-mail', async () => {
    renderPage(<AccountSettingsPage />)

    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue(fixtures.me.name)
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toBeDisabled()
  })

  it('saves a new name', async () => {
    const save = nock(API).patch('/api/auth/me', { name: 'Arthur' }).reply(200, { ...fixtures.me, name: 'Arthur' })
    const { user } = renderPage(<AccountSettingsPage />)

    const name = await screen.findByRole('textbox', { name: 'Name' })
    await user.clear(name)
    await user.type(name, 'Arthur')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(save.isDone()).toBe(true))
    expect(await screen.findByText('Name updated')).toBeInTheDocument()
  })

  it('shows the field error the API answers with', async () => {
    nock(API)
      .patch('/api/auth/me')
      .reply(400, { message: 'validation.failed', errors: { fieldErrors: { name: ['validation.nameTooLong'] } } })
    const { user } = renderPage(<AccountSettingsPage />)

    const name = await screen.findByRole('textbox', { name: 'Name' })
    await user.type(name, ' Junior')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText(/at most 60|too long/i)).toBeInTheDocument()
  })
})
