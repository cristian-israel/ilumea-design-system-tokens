# Switch vs Checkbox vs Toggle

| Controle | Quando usar |
| --- | --- |
| **Switch** | Um valor booleano ligado/desligado (preferências, flags de formulário, visibilidade de coluna na DataTable). Em RHF: `RHFSwitch`. |
| **Checkbox** | Seleção múltipla de opções em uma lista (filtros multiSelect, coluna `_selecao` da DataTable, marcar vários itens). Não use para um único boolean. |
| **DropdownMenuCheckboxItem** | Item de menu com checkmark (quando o menu exige esse padrão nativo). |
| **RadioGroup** | Escolha exclusiva entre poucas opções rotuladas. |
| **Toggle / ToggleGroup** | Ações de toolbar / formatação (ícones, alinhamento), não preferência persistida de “on/off” de produto. |

Padrão Ilumea: **boolean = Switch**.
