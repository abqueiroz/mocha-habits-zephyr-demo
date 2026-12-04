import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { updateName, useSessionUser } from '@mocha-demo/api-client'
import { fieldError } from '../utils/fieldError'

/** The profile form: the name being edited and its save. */
export function useProfileForm() {
  const user = useSessionUser()
  const [name, setName] = useState(user.name)

  const save = useMutation({
    mutationFn: () => updateName(name.trim()),
    meta: { inlineErrors: true },
  })

  const trimmed = name.trim()
  const unchanged = trimmed === user.name

  const changeName = (value: string) => {
    setName(value)
    save.reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate()
  }

  return {
    user,
    name,
    changeName,
    nameError: fieldError(save.error, 'name'),
    canSave: !unchanged && trimmed.length > 0,
    saving: save.isPending,
    saved: save.isSuccess && !save.isPending,
    handleSubmit,
  }
}
