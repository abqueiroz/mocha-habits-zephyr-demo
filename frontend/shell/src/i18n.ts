import { defineNamespace } from '@mocha-demo/i18n'

const ptBR = {
  settings: {
    title: 'Configurações',
    description: 'Seu nome, fuso horário, tema e idioma.',
    profile: {
      title: 'Perfil',
      description: 'Como você aparece no app. Todo "hoje" usa o seu fuso horário.',
      name: 'Nome',
      timezone: 'Fuso horário',
      useDevice: 'Usar o fuso deste aparelho ({{timezone}})',
      saved: 'Perfil salvo.',
    },
    appearance: {
      title: 'Aparência',
      description: 'O tema "Sistema" segue o modo claro ou escuro do aparelho.',
    },
    language: {
      title: 'Idioma',
      description: 'Os textos do app. O que você escreve (metas, notas) não é traduzido.',
    },
    demo: {
      title: 'Sobre esta demonstração',
      description:
        'Versão reduzida do Mocha Habits: micro-frontends com Module Federation e um BFF NestJS. Não há login: todos usam o mesmo usuário de demonstração.',
    },
  },
}

const enUS: typeof ptBR = {
  settings: {
    title: 'Settings',
    description: 'Your name, time zone, theme and language.',
    profile: {
      title: 'Profile',
      description: 'How you appear in the app. Every "today" uses your time zone.',
      name: 'Name',
      timezone: 'Time zone',
      useDevice: 'Use this device’s time zone ({{timezone}})',
      saved: 'Profile saved.',
    },
    appearance: {
      title: 'Appearance',
      description: 'The "System" theme follows the device’s light or dark mode.',
    },
    language: {
      title: 'Language',
      description: 'The app’s words. What you write (goals, notes) is not translated.',
    },
    demo: {
      title: 'About this demo',
      description:
        'A reduced version of Mocha Habits: micro-frontends with Module Federation and a NestJS BFF. There is no sign-in: everyone uses the same demo user.',
    },
  },
}

export const shellText = defineNamespace('shell', ptBR, enUS)
