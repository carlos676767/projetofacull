/**
 * Ponto de Entrada Principal (Clean Code & PT-BR)
 * Inicialização, roteamento e tratamento de eventos da interface.
 */

import './style.css';
import { state } from './state.js';
import { api } from './api.js';
import { renderLayout } from './views/LayoutView.js';
import { renderDashboard } from './views/DashboardView.js';
import { renderOrdens } from './views/OrdensView.js';
import { renderMaquinas } from './views/MaquinasView.js';
import { renderPreventivas } from './views/PreventivasView.js';
import { renderPecas } from './views/PecasView.js';
import { renderRelatorios } from './views/RelatoriosView.js';
import { renderEquipe } from './views/EquipeView.js';
import {
  fecharModal,
  modalNovaOrdem,
  modalDetalhesOrdem,
  modalAtenderOrdem,
  modalAtualizarHoras,
  modalNovoEquipamento,
  modalNovoPlano,
  modalNovaPeca,
  modalNovoUsuario,
  modalTrocarUsuario
} from './modals.js';

const appElemento = document.getElementById('app');
let timerToast = null;

/**
 * Exibe notificação temporária toast na tela
 */
export function exibirToast(mensagem) {
  const toast = document.getElementById('toast-notification');
  if (!toast) return;

  toast.textContent = mensagem;
  toast.classList.add('visible');

  clearTimeout(timerToast);
  timerToast = setTimeout(() => {
    toast.classList.remove('visible');
  }, 3200);
}

/**
 * Renderiza a view correspondente à rota atual
 */
export function renderizar() {
  const rota = location.hash.slice(1) || 'dashboard';
  state.paginaAtual = rota;

  const mapaViews = {
    dashboard: renderDashboard,
    ordens: renderOrdens,
    maquinas: renderMaquinas,
    preventivas: renderPreventivas,
    pecas: renderPecas,
    relatorios: renderRelatorios,
    equipe: renderEquipe
  };

  const renderizador = mapaViews[rota] || renderDashboard;
  appElemento.innerHTML = renderLayout(renderizador());
}

/**
 * Exportação de relatório em formato CSV
 */
function exportarCSV() {
  const dados = state.relatorio?.porMaquina || [];
  const cabecalho = ['Código', 'Equipamento', 'Setor', 'Horímetro (h)', 'Falhas Corretivas', 'OS Resolvidas', 'Tempo Médio (min)', 'Custo Total (R$)'];

  const linhas = dados.map(m => [
    m.codigo,
    m.nome,
    m.setor,
    m.horas,
    m.falhas,
    m.resolvidas,
    m.tempoMedioMinutos ?? '',
    (m.custo / 100).toFixed(2)
  ]);

  const escaparCSV = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const conteudo = '\uFEFF' + [
    cabecalho.map(escaparCSV).join(';'),
    ...linhas.map(linha => linha.map(escaparCSV).join(';'))
  ].join('\r\n');

  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Relatorio-Manutencao-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);

  exibirToast('Relatório CSV exportado com sucesso!');
}

/**
 * Delegação global de eventos de clique
 */
document.addEventListener('click', async (evento) => {
  const botaoAcao = evento.target.closest('[data-action]');
  if (!botaoAcao) return;

  const { action, id } = botaoAcao.dataset;

  const acaoParaFuncao = {
    'fechar-modal': fecharModal,
    'modal-nova-ordem': () => modalNovaOrdem(),
    'modal-nova-ordem-maquina': () => modalNovaOrdem(id),
    'ver-ordem': () => modalDetalhesOrdem(id),
    'atender-ordem': () => { fecharModal(); modalAtenderOrdem(id); },
    'modal-atualizar-horas': () => modalAtualizarHoras(id),
    'modal-nova-maquina': modalNovoEquipamento,
    'modal-novo-plano': modalNovoPlano,
    'modal-nova-peca': modalNovaPeca,
    'modal-novo-usuario': modalNovoUsuario,
    'modal-trocar-usuario': modalTrocarUsuario,
    'navegar-ordens': () => { location.hash = 'ordens'; },
    'navegar-maquinas': () => { location.hash = 'maquinas'; },
    'exportar-csv': exportarCSV,
    'selecionar-perfil': () => {
      state.definirUsuarioAtivo(id);
      fecharModal();
      renderizar();
      exibirToast(`Perfil ativo: ${state.usuarioAtivo.nome}`);
    }
  };

  const handler = acaoParaFuncao[action];
  if (handler) {
    await handler();
  }
});

/**
 * Atualização da tela ao trocar hash da URL
 */
window.addEventListener('hashchange', () => {
  state.termoBusca = '';
  fecharModal();
  renderizar();
  window.scrollTo(0, 0);
});

/**
 * Busca em tempo real
 */
document.addEventListener('input', (evento) => {
  if (evento.target.id === 'filtro-busca') {
    state.termoBusca = evento.target.value;
    const posicaoCursor = evento.target.selectionStart;
    renderizar();
    const campo = document.getElementById('filtro-busca');
    if (campo) {
      campo.focus();
      campo.setSelectionRange(posicaoCursor, posicaoCursor);
    }
  }
});

/**
 * Filtros de Status e Prioridade
 */
document.addEventListener('change', (evento) => {
  if (evento.target.id === 'filtro-status') {
    state.filtroStatus = evento.target.value;
    renderizar();
  } else if (evento.target.id === 'filtro-prioridade') {
    state.filtroPrioridade = evento.target.value;
    renderizar();
  }
});

/**
 * Submissão de Formulários
 */
document.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const form = evento.target;
  const caixaErro = form.querySelector('#form-error-msg');
  if (caixaErro) {
    caixaErro.style.display = 'none';
    caixaErro.textContent = '';
  }

  try {
    const formData = new FormData(form);

    if (form.id === 'form-nova-ordem') {
      await api.abrirOrdem({
        maquina_id: formData.get('maquina_id'),
        tipo: formData.get('tipo'),
        prioridade: formData.get('prioridade'),
        operador_id: formData.get('operador_id') || state.usuarioAtivo?.id || null,
        maquina_parada: formData.get('maquina_parada') === '1',
        descricao: formData.get('descricao')
      });
      exibirToast('Ordem de serviço aberta com sucesso!');
    }

    else if (form.id === 'form-atender-ordem') {
      const ordemId = form.dataset.id;
      const linhasPecas = form.querySelectorAll('.peca-consumo-linha');
      const pecas = [];

      for (const linha of linhasPecas) {
        const pecaId = linha.querySelector('.peca-consumo-id').value;
        const qtd = linha.querySelector('.peca-consumo-qtd').value;
        if (pecaId && qtd) {
          pecas.push({ peca_id: Number(pecaId), quantidade: Number(qtd) });
        }
      }

      await api.atualizarStatusOrdem(ordemId, {
        status: formData.get('status'),
        tecnico_id: formData.get('tecnico_id') || state.usuarioAtivo?.id,
        servico_realizado: formData.get('servico_realizado'),
        mao_obra_centavos: Number(formData.get('mao_obra_centavos')) || 0,
        pecas
      });
      exibirToast('Ordem de serviço atualizada com sucesso!');
    }

    else if (form.id === 'form-atualizar-horas') {
      const maquinaId = form.dataset.id;
      const resposta = await api.atualizarHoras(maquinaId, formData.get('horas'));
      const avisoPreventivas = resposta.preventivasGeradas > 0 
        ? ` (${resposta.preventivasGeradas} preventivas automáticas abertas)` 
        : '';
      exibirToast(`Horímetro atualizado!${avisoPreventivas}`);
    }

    else if (form.id === 'form-novo-equipamento') {
      await api.cadastrarMaquina({
        codigo: formData.get('codigo'),
        nome: formData.get('nome'),
        setor: formData.get('setor'),
        horas: Number(formData.get('horas')) || 0
      });
      exibirToast('Equipamento cadastrado com sucesso!');
    }

    else if (form.id === 'form-novo-plano') {
      await api.cadastrarPlano({
        maquina_id: formData.get('maquina_id'),
        tarefa: formData.get('tarefa'),
        intervalo_horas: formData.get('intervalo_horas'),
        proxima_hora: formData.get('proxima_hora') || undefined
      });
      exibirToast('Plano preventivo cadastrado com sucesso!');
    }

    else if (form.id === 'form-nova-peca') {
      await api.cadastrarPeca({
        codigo: formData.get('codigo'),
        nome: formData.get('nome'),
        estoque: Number(formData.get('estoque')) || 0,
        estoque_minimo: Number(formData.get('estoque_minimo')) || 0,
        custo_centavos: Number(formData.get('custo_centavos')) || 0
      });
      exibirToast('Peça cadastrada no almoxarifado!');
    }

    else if (form.id === 'form-novo-usuario') {
      await api.cadastrarUsuario({
        nome: formData.get('nome'),
        email: formData.get('email'),
        cargo: formData.get('cargo')
      });
      exibirToast('Colaborador cadastrado com sucesso!');
    }

    await state.sincronizar();
    fecharModal();
    renderizar();

  } catch (erro) {
    if (caixaErro) {
      caixaErro.textContent = erro.message;
      caixaErro.style.display = 'block';
    } else {
      alert('Aviso: ' + erro.message);
    }
  }
});

/**
 * Inicialização
 */
async function inicializarApp() {
  try {
    await state.sincronizar();
    renderizar();
  } catch (erro) {
    appElemento.innerHTML = `
      <div class="loading-screen" style="color: #dc2626;">
        <p><strong>Erro de conexão com o banco SQLite.</strong></p>
        <p style="font-size: 13px; color: #64748b;">Inicie o backend com <code>npm run server</code> em http://localhost:3001</p>
        <button class="btn btn-primary" onclick="location.reload()">Tentar Novamente</button>
      </div>
    `;
  }
}

inicializarApp();
