/**
 * Cliente de Comunicação com a API Backend (SQLite)
 * Funções assíncronas limpas e com tratamento de erro.
 */

const URL_BASE = '/api';

async function requisitar(caminho, opcoes = {}) {
  const configuracao = {
    headers: {
      'Content-Type': 'application/json',
      ...opcoes.headers
    },
    ...opcoes
  };

  const resposta = await fetch(`${URL_BASE}${caminho}`, configuracao);
  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.erro || 'Falha na comunicação com o servidor.');
  }

  return dados;
}

export const api = {
  // Relatórios e KPIs
  obterResumo: () => requisitar('/relatorios/resumo'),

  // Máquinas e Horímetros
  listarMaquinas: () => requisitar('/maquinas'),
  buscarMaquina: (id) => requisitar(`/maquinas/${id}`),
  cadastrarMaquina: (dados) => requisitar('/maquinas', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarHoras: (id, horas) => requisitar(`/maquinas/${id}/horas`, { method: 'PATCH', body: JSON.stringify({ horas }) }),

  // Ordens de Serviço
  listarOrdens: () => requisitar('/ordens'),
  buscarOrdem: (id) => requisitar(`/ordens/${id}`),
  abrirOrdem: (dados) => requisitar('/ordens', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarStatusOrdem: (id, dados) => requisitar(`/ordens/${id}/status`, { method: 'PATCH', body: JSON.stringify(dados) }),

  // Planos Preventivos
  listarPlanos: () => requisitar('/planos'),
  cadastrarPlano: (dados) => requisitar('/planos', { method: 'POST', body: JSON.stringify(dados) }),

  // Almoxarifado / Peças
  listarPecas: () => requisitar('/pecas'),
  cadastrarPeca: (dados) => requisitar('/pecas', { method: 'POST', body: JSON.stringify(dados) }),

  // Equipe / Usuários
  listarUsuarios: () => requisitar('/usuarios'),
  cadastrarUsuario: (dados) => requisitar('/usuarios', { method: 'POST', body: JSON.stringify(dados) })
};
