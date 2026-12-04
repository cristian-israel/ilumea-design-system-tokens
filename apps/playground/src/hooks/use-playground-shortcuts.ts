import { useRegisterShortcuts, type Shortcut } from '@cristian-israel/ilumea_app_kit'
import { toast } from '@cristian-israel/ilumea_ui'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'

/** Atalhos de demo do playground (além dos built-ins do AppShell). */
export function usePlaygroundShortcuts() {
  const navigate = useNavigate()

  const shortcuts = useMemo<Shortcut[]>(
    () => [
      {
        id: 'pg:home',
        keys: 'g h',
        label: 'Ir para Início',
        group: 'Navegação',
        run: () => navigate('/'),
      },
      {
        id: 'pg:clientes',
        keys: 'g c',
        label: 'Ir para Clientes',
        group: 'Navegação',
        run: () => navigate('/clientes'),
      },
      {
        id: 'pg:tabela',
        keys: 'g t',
        label: 'Ir para Tabela',
        group: 'Navegação',
        run: () => navigate('/tabela'),
      },
      {
        id: 'pg:toast',
        keys: 'mod+shift+i',
        label: 'Toast de demo',
        group: 'Playground',
        run: () => toast.info('Atalho do playground'),
      },
    ],
    [navigate],
  )

  useRegisterShortcuts(shortcuts)
}
