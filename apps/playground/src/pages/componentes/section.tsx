import { Card, CardContent, CardHeader, CardTitle } from '@cristian-israel/ilumea_ui'
import type { ReactNode } from 'react'

export function ComponentSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="gap-1.5 pb-0">
        <CardTitle className="text-title">{title}</CardTitle>
        {description ? <p className="text-caption text-muted-foreground">{description}</p> : null}
      </CardHeader>
      <CardContent className="pt-4">{children}</CardContent>
    </Card>
  )
}
