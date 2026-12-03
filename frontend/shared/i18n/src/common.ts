import { defineNamespace } from './define'

/** Words every app uses: navigation, actions, periods, the components' own labels. */
const ptBR = {
  appName: 'Mocha',
  /** The design system components' own words (DesignSystemLocaleProvider). */
  designSystem: {"close":"Fechar","goBack":"Voltar","removeFilter":"Remover filtro","clearSearch":"Limpar busca","clearSelection":"Limpar seleção","clearAll":"Limpar tudo","select":"Selecione...","search":"Buscar...","noOptions":"Nenhuma opção encontrada","noResults":"Nenhum resultado encontrado","pickDate":"Escolha uma data","pickTime":"Escolha um horário","pickDateTime":"Escolha data e hora","previous":"Anterior","next":"Próxima","previousPage":"Ir para a página anterior","nextPage":"Ir para a próxima página","morePages":"Mais páginas","rowsPerPage":"Linhas por página","pageRange":"{start}–{end} de {total}","zeroResults":"0 resultados","selectAll":"Selecionar todos","selectRow":"Selecionar linha {number}","copied":"Copiado","copyFailed":"Não foi possível copiar","weekdays":"Dias da semana","previousMonth":"Mês anterior","nextMonth":"Próximo mês"},
  nav: {
    main: 'Navegação principal',
    home: 'Início',
    goals: 'Metas',
    performance: 'Desempenho',
    settings: 'Configurações',
    settingsShort: 'Ajustes',
  },
  actions: {
    save: 'Salvar',
    cancel: 'Cancelar',
    create: 'Criar',
    edit: 'Editar',
    delete: 'Excluir',
    archive: 'Arquivar',
    restore: 'Restaurar',
    close: 'Fechar',
    retry: 'Tentar de novo',
  },
  periods: {
    daily: 'Diária',
    weekly: 'Semanal',
    monthly: 'Mensal',
  },
  /** How often a goal is due, e.g. "3× por semana". */
  cadence: {
    daily: 'Todo dia',
    weekly_one: '{{count}}× por semana',
    weekly_other: '{{count}}× por semana',
    monthly_one: '{{count}}× por mês',
    monthly_other: '{{count}}× por mês',
  },
  theme: {
    label: 'Tema',
    light: 'Claro',
    dark: 'Escuro',
    system: 'Sistema',
  },
  language: {
    label: 'Idioma',
    'pt-BR': 'Português',
    'en-US': 'English',
    switchTo: 'Mudar para {{language}}',
    short: { 'pt-BR': 'PT', 'en-US': 'EN' },
  },
  account: {
    lightTheme: 'Tema claro',
    darkTheme: 'Tema escuro',
  },
  remote: {
    unavailable: 'Não foi possível carregar esta parte do app ({{name}}).',
  },
  days_one: '{{count}} dia',
  days_other: '{{count}} dias',
  points_one: '{{count, number}} ponto',
  points_other: '{{count, number}} pontos',
}

const enUS: typeof ptBR = {
  appName: 'Mocha',
  designSystem: {"close":"Close","goBack":"Go back","removeFilter":"Remove filter","clearSearch":"Clear search","clearSelection":"Clear selection","clearAll":"Clear all","select":"Select...","search":"Search...","noOptions":"No options found","noResults":"No results found","pickDate":"Pick a date","pickTime":"Pick a time","pickDateTime":"Pick a date & time","previous":"Previous","next":"Next","previousPage":"Go to previous page","nextPage":"Go to next page","morePages":"More pages","rowsPerPage":"Rows per page","pageRange":"{start}–{end} of {total}","zeroResults":"0 results","selectAll":"Select all","selectRow":"Select row {number}","copied":"Copied","copyFailed":"Couldn't copy","weekdays":"Days of the week","previousMonth":"Previous month","nextMonth":"Next month"},
  nav: {
    main: 'Main navigation',
    home: 'Home',
    goals: 'Goals',
    performance: 'Performance',
    settings: 'Settings',
    settingsShort: 'Settings',
  },
  actions: {
    save: 'Save',
    cancel: 'Cancel',
    create: 'Create',
    edit: 'Edit',
    delete: 'Delete',
    archive: 'Archive',
    restore: 'Restore',
    close: 'Close',
    retry: 'Try again',
  },
  periods: {
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
  },
  cadence: {
    daily: 'Every day',
    weekly_one: '{{count}}× a week',
    weekly_other: '{{count}}× a week',
    monthly_one: '{{count}}× a month',
    monthly_other: '{{count}}× a month',
  },
  theme: {
    label: 'Theme',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
  language: {
    label: 'Language',
    'pt-BR': 'Português',
    'en-US': 'English',
    switchTo: 'Switch to {{language}}',
    short: { 'pt-BR': 'PT', 'en-US': 'EN' },
  },
  account: {
    lightTheme: 'Light theme',
    darkTheme: 'Dark theme',
  },
  remote: {
    unavailable: 'This part of the app ({{name}}) could not be loaded.',
  },
  days_one: '{{count}} day',
  days_other: '{{count}} days',
  points_one: '{{count, number}} point',
  points_other: '{{count, number}} points',
}

export const common = defineNamespace('common', ptBR, enUS)
