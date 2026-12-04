import type { Meta, StoryObj } from '@storybook/react-vite'

const grayScale = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const

const statusTokens = [
  { name: 'success', bg: 'bg-success', fg: 'text-success-foreground' },
  { name: 'destructive', bg: 'bg-destructive', fg: 'text-destructive-foreground' },
  { name: 'warning', bg: 'bg-warning', fg: 'text-warning-foreground' },
  { name: 'info', bg: 'bg-info', fg: 'text-info-foreground' },
] as const

const typeScale = [
  { name: 'caption', className: 'text-caption' },
  { name: 'label', className: 'text-label' },
  { name: 'body', className: 'text-body' },
  { name: 'title', className: 'text-title font-heading' },
  { name: 'display', className: 'text-display font-heading' },
] as const

const spaceSamples = [
  { name: 'control-xs', className: 'h-control-xs' },
  { name: 'control-sm', className: 'h-control-sm' },
  { name: 'control-md', className: 'h-control-md' },
  { name: 'control-lg', className: 'h-control-lg' },
] as const

function TokensPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="font-heading text-title font-medium">Tokens</h1>
        <p className="text-body text-muted-foreground">
          Cinzas, status, tipografia e controles. Alternar tema na toolbar.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-label font-medium">Cinzas</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {grayScale.map((step) => (
            <div key={step} className="overflow-hidden rounded-md border border-border">
              <div className="h-12" style={{ background: `var(--gray-${step})` }} />
              <p className="px-2 py-1 text-caption text-muted-foreground">gray-{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-label font-medium">Status</h2>
        <div className="flex flex-wrap gap-2">
          {statusTokens.map((token) => (
            <span
              key={token.name}
              className={`rounded-md px-3 py-1.5 text-caption font-medium ${token.bg} ${token.fg}`}
            >
              {token.name}
            </span>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-label font-medium">Tipografia</h2>
        <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-4">
          {typeScale.map((item) => (
            <p key={item.name} className={item.className}>
              {item.name} — Ilumea design system
            </p>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-label font-medium">Controles (altura)</h2>
        <div className="flex flex-wrap items-end gap-3">
          {spaceSamples.map((item) => (
            <div key={item.name} className="flex flex-col items-center gap-1">
              <div className={`w-16 rounded-md bg-primary ${item.className}`} />
              <span className="text-caption text-muted-foreground">{item.name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-label font-medium">Superfícies</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border border-border bg-background p-3 text-caption">background</div>
          <div className="rounded-md border border-border bg-card p-3 text-caption shadow-sm">card</div>
          <div className="rounded-md border border-border bg-surface-inset p-3 text-caption">surface-inset</div>
          <div className="rounded-md border border-border bg-muted p-3 text-caption">muted</div>
        </div>
        <div className="rounded-md border border-border bg-card p-3">
          <p className="mb-2 text-caption text-muted-foreground">Card → inset</p>
          <div className="rounded-md border border-border bg-surface-inset p-2 text-caption">surface-inset</div>
        </div>
      </section>
    </div>
  )
}

const meta = {
  title: 'Foundation/Tokens',
  component: TokensPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof TokensPage>

export default meta
type Story = StoryObj<typeof meta>

export const Overview: Story = {}
