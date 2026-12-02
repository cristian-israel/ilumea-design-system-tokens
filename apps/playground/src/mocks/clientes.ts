export type Cliente = {
  id: string
  nome: string
  cidade: string
  status: 'ativo' | 'pendente' | 'bloqueado'
}

export const clientes: Cliente[] = [
  {
    id: '1',
    nome: 'Construtora Horizonte Azul Engenharia e Participações Ltda.',
    cidade: 'Florianópolis',
    status: 'ativo',
  },
  { id: '2', nome: 'Ana', cidade: 'Joinville', status: 'pendente' },
  { id: '3', nome: 'Oficina do Zé', cidade: 'Blumenau', status: 'bloqueado' },
  { id: '4', nome: 'Mercado Central', cidade: 'Chapecó', status: 'ativo' },
  { id: '5', nome: 'Clínica Bem Estar', cidade: 'Lages', status: 'ativo' },
  { id: '6', nome: 'Transportes Serra Alta', cidade: 'Criciúma', status: 'pendente' },
  { id: '7', nome: 'Padaria Pão Quente', cidade: 'Itajaí', status: 'ativo' },
  { id: '8', nome: 'Estúdio Norte', cidade: 'Balneário Camboriú', status: 'ativo' },
  { id: '9', nome: 'Cooperativa Vale Verde', cidade: 'Rio do Sul', status: 'bloqueado' },
  { id: '10', nome: 'Laboratório Sul', cidade: 'Tubarão', status: 'pendente' },
  { id: '11', nome: 'Escola Horizonte', cidade: 'São José', status: 'ativo' },
  { id: '12', nome: 'Hotel Mar Aberto', cidade: 'Bombinhas', status: 'ativo' },
]
