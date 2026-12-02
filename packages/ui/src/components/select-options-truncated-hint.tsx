export function SelectOptionsTruncatedHint({
  displayedCount,
  filteredCount,
}: {
  displayedCount: number
  filteredCount: number
}) {
  if (filteredCount <= displayedCount) return null

  return (
    <div className="px-2 py-1.5 text-caption text-muted-foreground">
      Mostrando {displayedCount} de {filteredCount}. Refine a busca para ver o restante.
    </div>
  )
}
