import { Card, CardContent, CardHeader, CardTitle } from '@ilumea/ui'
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
      <CardHeader className="gap-1">
        <CardTitle className="text-title">{title}</CardTitle>
        {description ? <p className="text-caption text-muted-foreground">{description}</p> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
