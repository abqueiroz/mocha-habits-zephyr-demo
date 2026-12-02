import { useMemo, useState } from 'react'

const WEEKS = 20
const DAY_MS = 86_400_000

// Etapa 1 placeholder: a deterministic pattern instead of real check-ins, so
// the graph looks the same on every reload.
function sampleCount(index: number) {
  return (index * 7 + (index % 5) * 3) % 5
}

const SHADES = ['#ece8dc', '#b7e4c5', '#62da8a', '#1fa65a', '#047d3f']

export default function PerformancePage() {
  const days = useMemo(() => {
    const today = Date.now()
    return Array.from({ length: WEEKS * 7 }, (_, index) => ({
      date: new Date(today - (WEEKS * 7 - 1 - index) * DAY_MS).toISOString().slice(0, 10),
      count: sampleCount(index),
    }))
  }, [])
  const [selected, setSelected] = useState<string | null>(null)
  const selectedDay = days.find((day) => day.date === selected)

  return (
    <section>
      <h1>Desempenho</h1>
      <div
        role="grid"
        aria-label="Gráfico de contribuição"
        style={{ display: 'grid', gridTemplateRows: 'repeat(7, 12px)', gridAutoFlow: 'column', gap: 3 }}
      >
        {days.map((day) => (
          <button
            key={day.date}
            type="button"
            title={day.date}
            aria-label={`${day.date}: ${day.count} check-ins`}
            onClick={() => setSelected(day.date)}
            style={{
              width: 12,
              height: 12,
              padding: 0,
              border: day.date === selected ? '1px solid #1d2a22' : 0,
              borderRadius: 3,
              background: SHADES[day.count],
            }}
          />
        ))}
      </div>
      <p>{selectedDay ? `${selectedDay.date}: ${selectedDay.count} check-ins` : 'Toque num dia para ver os detalhes.'}</p>
    </section>
  )
}
