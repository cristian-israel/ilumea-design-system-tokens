# Stepper

Casca multi-etapa Operate em `@ilumea/app-kit`. Sem domínio: o host valida, busca dados e renderiza o corpo de cada passo.

## API

```tsx
import { Stepper } from '@ilumea/app-kit'

<Stepper
  steps={[
    { id: 'dados', label: 'Dados' },
    { id: 'revisao', label: 'Revisão' },
    { id: 'envio', label: 'Envio' },
  ]}
  current={step}
  onCurrentChange={setStep}
  onFinish={() => void submit()}
  nextDisabled={!form.formState.isValid}
>
  {/* conteúdo do passo atual */}
</Stepper>
```

- `current`: índice 0-based controlado pelo host.
- Passos já concluídos são clicáveis para voltar; futuros não.
- `onNext` / `onBack` / `onFinish` são hooks opcionais além de `onCurrentChange`.

Playground: Componentes → Fluxos (ou Formulários).
