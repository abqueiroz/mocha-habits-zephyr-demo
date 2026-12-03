import { showSnackbar } from '@mocha/design-system'
import { createQueryClient } from '@mocha-demo/api-client'
import { errorMessage } from '@mocha-demo/i18n'

/**
 * The one QueryClient of the app, created by the shell and used by every
 * remote through the shared @tanstack/react-query context. A mutation that
 * fails anywhere (unless its form shows the error) becomes a snackbar, as in
 * Mocha.
 */
export const queryClient = createQueryClient({
  onMutationError: (error) => showSnackbar({ title: errorMessage(error), variant: 'error' }),
})
