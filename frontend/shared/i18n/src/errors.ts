import { parseMessage, type MessageKey } from '@mocha-demo/api-types'
import { defineNamespace } from './define'
import { i18n } from './instance'

type ErrorTexts = Record<MessageKey | 'generic' | 'network.unreachable', string>

/**
 * One sentence per API message key (MESSAGE_KEYS in @mocha-demo/api-types),
 * typed against that list: a key the API can send and no sentence here fails
 * `typecheck`. Keys use dots, so they are stored flat (keySeparator off).
 */
const ptBR: ErrorTexts = {
  generic: 'Algo deu errado. Tente de novo.',
  'network.unreachable': 'Não foi possível falar com a API. Ela está rodando?',
  'validation.failed': 'Confira os campos destacados.',
  'validation.nameRequired': 'Informe um nome.',
  'validation.nameTooLong': 'Use no máximo 60 caracteres.',
  'validation.invalidTimezone': 'Escolha um fuso horário da lista.',
  'validation.goalTitleRequired': 'Dê um nome à meta.',
  'validation.goalTitleTooLong': 'Use no máximo 80 caracteres.',
  'validation.descriptionTooLong': 'Use no máximo 500 caracteres.',
  'validation.targetMin': 'Pelo menos 1 vez.',
  'validation.maxTarget': 'No máximo {{max}} neste período.',
  'validation.invalidDate': 'Data inválida.',
  'validation.endBeforeStart': 'O fim não pode ser antes do início.',
  'validation.noteTooLong': 'Use no máximo 280 caracteres.',
  'goal.notFound': 'Esta meta não existe mais.',
  'goal.notActiveToday': 'Esta meta não está ativa hoje.',
  'goal.archived': 'Esta meta está arquivada.',
  'server.unexpected': 'Erro inesperado no servidor.',
}

const enUS: ErrorTexts = {
  generic: 'Something went wrong. Please try again.',
  'network.unreachable': 'Could not reach the API. Is it running?',
  'validation.failed': 'Check the highlighted fields.',
  'validation.nameRequired': 'Enter a name.',
  'validation.nameTooLong': 'Use at most 60 characters.',
  'validation.invalidTimezone': 'Pick a time zone from the list.',
  'validation.goalTitleRequired': 'Give the goal a name.',
  'validation.goalTitleTooLong': 'Use at most 80 characters.',
  'validation.descriptionTooLong': 'Use at most 500 characters.',
  'validation.targetMin': 'At least once.',
  'validation.maxTarget': 'At most {{max}} in this period.',
  'validation.invalidDate': 'Invalid date.',
  'validation.endBeforeStart': 'The end cannot be before the start.',
  'validation.noteTooLong': 'Use at most 280 characters.',
  'goal.notFound': 'This goal no longer exists.',
  'goal.notActiveToday': 'This goal is not active today.',
  'goal.archived': 'This goal is archived.',
  'server.unexpected': 'Unexpected server error.',
}

defineNamespace('errors', ptBR, enUS)

/**
 * A sentence for any message the API (or the API client) produced: a key,
 * maybe with parameters (`validation.maxTarget?max=7`). Unknown keys and
 * non-key messages get the generic sentence.
 */
export function translateMessage(message: string | undefined) {
  if (!message) return i18n.t('generic', { ns: 'errors', keySeparator: false })
  const { key, params } = parseMessage(message)
  return i18n.t(key, {
    ns: 'errors',
    keySeparator: false,
    ...params,
    defaultValue: i18n.t('generic', { ns: 'errors', keySeparator: false }),
  })
}

/** The sentence for whatever a query or mutation threw. */
export function errorMessage(error: unknown) {
  return translateMessage(error instanceof Error ? error.message : undefined)
}
