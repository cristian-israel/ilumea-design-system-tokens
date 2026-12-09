import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  Switch,
} from '@cristian-israel/ilumea_ui'

import { useNativeNotifications } from './use-native-notifications'

/**
 * Card de ativação e controle das notificações do sistema (fora do site).
 * Some quando o navegador não suporta a Notification API.
 */
export function NativeNotificationsCard() {
  const { supported, permission, enabled, setEnabled, request } = useNativeNotifications()

  if (!supported) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notificações do sistema</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {permission === 'granted' ? (
            <Badge variant={enabled ? 'success' : 'outline'}>
              {enabled ? 'Ativadas' : 'Pausadas'}
            </Badge>
          ) : permission === 'denied' ? (
            <Badge variant="destructive">Bloqueadas</Badge>
          ) : (
            <Badge variant="outline">Não ativadas</Badge>
          )}
          {permission === 'default' ? (
            <Button type="button" size="sm" onClick={() => void request()}>
              Ativar
            </Button>
          ) : null}
        </div>

        {permission === 'granted' ? (
          <div className="flex items-center gap-3">
            <Switch
              id="pref-system-notifications"
              checked={enabled}
              onCheckedChange={setEnabled}
            />
            <Label htmlFor="pref-system-notifications">
              Receber notificações fora do site
            </Label>
          </div>
        ) : null}

        <p className="text-caption text-muted-foreground">
          {permission === 'granted'
            ? enabled
              ? 'Você recebe avisos fora do site quando a aba não está em foco.'
              : 'Notificações do sistema pausadas neste navegador. Você pode reativar quando quiser.'
            : permission === 'denied'
              ? 'O navegador bloqueou as notificações. Libere nas configurações do site para receber avisos fora da aba.'
              : 'Receba avisos de mensagens e notificações mesmo com a aba em segundo plano.'}
        </p>
      </CardContent>
    </Card>
  )
}
