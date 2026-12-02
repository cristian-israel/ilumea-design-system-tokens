import { Navigate, Route } from 'react-router'

import type { GenerateSubRoutesOptions } from './types'

/** Sub-rotas locais (`novo`, `:id`, `:id/editar`) sob o splat da rota folha. */
export function GenerateSubRoutes({
  subRoutes,
  fallbackTo = '.',
}: GenerateSubRoutesOptions) {
  const fallbackValue = typeof fallbackTo === 'function' ? fallbackTo() : fallbackTo

  return subRoutes
    .map(({ path, element }) => (
      <Route
        key={path || 'index'}
        path={path}
        element={typeof element === 'function' ? element() : element}
      />
    ))
    .concat(
      <Route
        key="__fallback__"
        path="*"
        element={<Navigate to={fallbackValue} replace />}
      />,
    )
}
