import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@cristian-israel/ilumea_ui'

import { useNativeNotifications } from './use-native-notifications'

/**
 * Card de ativação das notificações do sistema (fora do site).
 * Some quando o navegador não suporta a Notification API.
 */
export function NativeNotificationsCard() {
  const { supported, permission, request } = useNativeNotifications()

  if (!supported) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notificações do sistema</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {permission === 'granted' ? (
            <Badge variant="success">Ativadas</Badge>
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
        <p className="text-caption text-muted-foreground">
          {permission === 'granted'
            ? 'Você recebe avisos fora do site quando a aba não está em foco.'
            : permission === 'denied'
              ? 'O navegador bloqueou as notificações. Libere nas configurações do site para receber avisos fora da aba.'
              : 'Receba avisos de mensagens e notificações mesmo com a aba em segundo plano.'}
        </p>
      </CardContent>
    </Card>
  )
}
