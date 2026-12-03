import { defineNamespace } from '@mocha-demo/i18n'

const ptBR = {
  title: 'Desempenho',
  description: 'Seu ano em quadradinhos: cada dia com check-in planta um.',
  range: {
    label: 'Período do gráfico',
    last12: 'Últimos 12 meses',
  },
  stats: {
    checkIns: 'Check-ins',
    points: 'Pontos',
    activeDays: 'Dias ativos',
    activeShare: '{{percent}}% dos dias',
    streak: 'Sequência atual',
    record: 'recorde de {{count}}',
  },
  graph: {
    title: 'Gráfico de contribuição',
    description: 'Toque num dia para ver as metas e as notas.',
    day_zero: 'Nenhum check-in em {{date}}',
    day_one: '{{count}} check-in em {{date}}',
    day_other: '{{count}} check-ins em {{date}}',
    aria: 'Gráfico de contribuição de {{from}} a {{to}}',
    less: 'Menos',
    more: 'Mais',
  },
  day: {
    hint: 'Escolha um dia no gráfico.',
    none: 'Nada registrado neste dia.',
    checkIns_one: '{{count}} check-in',
    checkIns_other: '{{count}} check-ins',
  },
  weekdays: {
    title: 'Consistência por dia da semana',
    description: 'Check-ins no período, por dia da semana.',
    best: 'Seu dia mais forte é {{day}}.',
  },
  bestDay: {
    title: 'Melhor dia',
    value_one: '{{count}} meta',
    value_other: '{{count}} metas',
  },
  empty: {
    title: 'Ainda sem check-ins neste período',
    description: 'Marque metas no Início e o gráfico começa a encher.',
  },
}

const enUS: typeof ptBR = {
  title: 'Performance',
  description: 'Your year in tiles: every day with a check-in plants one.',
  range: {
    label: 'Graph period',
    last12: 'Last 12 months',
  },
  stats: {
    checkIns: 'Check-ins',
    points: 'Points',
    activeDays: 'Active days',
    activeShare: '{{percent}}% of the days',
    streak: 'Current streak',
    record: 'record of {{count}}',
  },
  graph: {
    title: 'Contribution graph',
    description: 'Tap a day to see its goals and notes.',
    day_zero: 'No check-ins on {{date}}',
    day_one: '{{count}} check-in on {{date}}',
    day_other: '{{count}} check-ins on {{date}}',
    aria: 'Contribution graph from {{from}} to {{to}}',
    less: 'Less',
    more: 'More',
  },
  day: {
    hint: 'Pick a day on the graph.',
    none: 'Nothing recorded on this day.',
    checkIns_one: '{{count}} check-in',
    checkIns_other: '{{count}} check-ins',
  },
  weekdays: {
    title: 'Consistency by weekday',
    description: 'Check-ins in the period, per weekday.',
    best: 'Your strongest day is {{day}}.',
  },
  bestDay: {
    title: 'Best day',
    value_one: '{{count}} goal',
    value_other: '{{count}} goals',
  },
  empty: {
    title: 'No check-ins in this period yet',
    description: 'Check goals on Home and the graph starts to fill.',
  },
}

export const performanceText = defineNamespace('performance', ptBR, enUS)
