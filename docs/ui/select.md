# Select / MultiSelect

Em `@cristian-israel/ilumea_ui` há duas camadas:

| Peça | Uso |
| --- | --- |
| `Select` (Radix) | Listas curtas sem busca (boolean, modo de data, etc.) |
| `SingleSelect` | Combobox com busca — preferido em formulário / filtro com opções |
| `MultiSelect` | Vários valores + busca + selecionar/desmarcar todos |

## SingleSelect

```ts
<SingleSelect
  options={[{ label: 'Ativo', value: 'ativo' }]}
  value={value}
  onChange={setValue}
  searchable // default true
  maxDisplayedOptions={100} // default
/>
```

- `searchable` opcional, **default `true`**.
- Busca com debounce (`docs/ui/busca-debounce.md`).
- Só renderiza até `maxDisplayedOptions`. Se o filtro tiver mais itens: *“Mostrando X de Y. Refine a busca…”* (`SelectOptionsTruncatedHint`).

## MultiSelect

```ts
<MultiSelect
  options={options}
  value={selected}
  onChange={setSelected}
  searchable // default true
  showSelectAll // default true
  maxDisplayedOptions={100}
  showSelected // badges opcionais
/>
```

- **Selecionar todos / Desmarcar todos** atua só nos itens **exibidos** (já filtrados + limitados), não na lista inteira bruta.
- Mesmo limite e hint de truncamento do SingleSelect.
- Filtros tipados da DataTable (`select`, `multiSelect`, `array*`, `string` com `filterOptions`) usam `MultiSelect`.

## Helpers

- `filterSelectOptions` / `limitSelectOptions`
- `DEFAULT_MAX_DISPLAYED_SELECT_OPTIONS` (= 100)
- `SelectOptionsTruncatedHint`

## Playground

`/componentes` → aba **Formulário**.
