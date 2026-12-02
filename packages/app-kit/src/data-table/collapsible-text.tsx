import { TruncatedHoverValue } from './truncated-hover-value'

export function CollapsibleText({ text }: { text: string }) {
  if (!text) {
    return <span className="text-muted-foreground">-</span>
  }

  return <TruncatedHoverValue text={text} />
}
