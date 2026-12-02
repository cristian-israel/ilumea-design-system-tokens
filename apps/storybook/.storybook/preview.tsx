import type { Preview } from '@storybook/react-vite'
import type { ReactNode } from 'react'

import '../src/styles.css'

function ThemeDecorator({
  theme,
  children,
}: {
  theme: string
  children: ReactNode
}) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme === 'dark' ? 'dark' : 'light'
  return <div className="min-h-40 bg-background p-4 text-foreground">{children}</div>
}

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    backgrounds: { disable: true },
  },
  globalTypes: {
    theme: {
      description: 'Tema light / dark',
      toolbar: {
        title: 'Tema',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    (Story, context) => (
      <ThemeDecorator theme={String(context.globals.theme ?? 'light')}>
        <Story />
      </ThemeDecorator>
    ),
  ],
}

export default preview
