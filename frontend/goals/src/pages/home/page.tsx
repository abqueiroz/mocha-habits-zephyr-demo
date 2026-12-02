import { useState } from 'react'

// Etapa 1 placeholder data; Etapa 2 moves it behind TanStack Query, Etapa 3 to the BFF.
const TODAY = [
  { id: 'read', title: 'Ler 10 páginas' },
  { id: 'run', title: 'Correr 5 km' },
  { id: 'water', title: 'Beber 2 L de água' },
]

const POINTS_PER_CHECK_IN = 10

/**
 * The state here also proves the federation setup: a hook in a remote only
 * works when the shell and the remote share ONE React. Two copies fail at the
 * first `useState` with "invalid hook call".
 */
export default function HomePage() {
  const [done, setDone] = useState<ReadonlySet<string>>(new Set())

  const toggle = (id: string) =>
    setDone((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <section>
      <h1>Início</h1>
      <p>
        {done.size} de {TODAY.length} metas feitas hoje · {done.size * POINTS_PER_CHECK_IN} pontos
      </p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {TODAY.map((goal) => (
          <li key={goal.id}>
            <label>
              <input type="checkbox" checked={done.has(goal.id)} onChange={() => toggle(goal.id)} />{' '}
              {goal.title}
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
