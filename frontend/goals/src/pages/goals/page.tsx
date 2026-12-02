// Etapa 1 placeholder data; the real list, filters and dialogs come with the BFF.
const GOALS = [
  { id: 'read', title: 'Ler 10 páginas', period: 'Diária' },
  { id: 'run', title: 'Correr 5 km', period: '3× por semana' },
  { id: 'water', title: 'Beber 2 L de água', period: 'Diária' },
  { id: 'call', title: 'Ligar para a família', period: '1× por semana' },
]

export default function GoalsPage() {
  return (
    <section>
      <h1>Metas</h1>
      <table>
        <thead>
          <tr>
            <th align="left">Meta</th>
            <th align="left">Período</th>
          </tr>
        </thead>
        <tbody>
          {GOALS.map((goal) => (
            <tr key={goal.id}>
              <td>{goal.title}</td>
              <td>{goal.period}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
