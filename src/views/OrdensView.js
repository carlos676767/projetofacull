import { state } from '../state.js';
import { formatarMoeda, formatarData, formatarCodigoOS, renderizarBadgeStatus, escapar } from '../utils/formatters.js';

export function renderOrdens() {
  const busca = state.termoBusca.toLowerCase();

  const ordensFiltradas = state.ordens.filter(o => {
    if (busca) {
      const matchCod = formatarCodigoOS(o.id).toLowerCase().includes(busca);
      const matchMaq = (o.maquina_nome || '').toLowerCase().includes(busca);
      const matchDesc = (o.descricao || '').toLowerCase().includes(busca);
      const matchSetor = (o.maquina_setor || '').toLowerCase().includes(busca);
      if (!matchCod && !matchMaq && !matchDesc && !matchSetor) return false;
    }

    if (state.filtroStatus !== 'Todos') {
      if (state.filtroStatus === 'Ativas') {
        if (o.status === 'Resolvida') return false;
      } else if (o.status !== state.filtroStatus) {
        return false;
      }
    }

    if (state.filtroPrioridade !== 'Todas') {
      if (o.prioridade !== state.filtroPrioridade) return false;
    }

    return true;
  });

  return `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Ordens de Serviço (OS)</h1>
          <p class="page-subtitle">Gestão de chamados corretivos e preventivos da planta.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-nova-ordem">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Nova Ordem de Serviço
          </button>
        </div>
      </div>

      <!-- Filtros e Busca -->
      <div class="filter-bar">
        <div class="search-input-wrap">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input 
            type="text" 
            id="filtro-busca" 
            placeholder="Buscar por código da OS, equipamento, setor ou descrição..." 
            value="${escapar(state.termoBusca)}" 
          />
        </div>

        <div class="filter-select-group">
          <select id="filtro-status" class="form-select">
            <option value="Todos" ${state.filtroStatus === 'Todos' ? 'selected' : ''}>Todos os Status</option>
            <option value="Ativas" ${state.filtroStatus === 'Ativas' ? 'selected' : ''}>Apenas Ativas</option>
            <option value="Aberta" ${state.filtroStatus === 'Aberta' ? 'selected' : ''}>Abertas</option>
            <option value="Em Manutenção" ${state.filtroStatus === 'Em Manutenção' ? 'selected' : ''}>Em Manutenção</option>
            <option value="Em Análise" ${state.filtroStatus === 'Em Análise' ? 'selected' : ''}>Em Análise</option>
            <option value="Aguardando Peça" ${state.filtroStatus === 'Aguardando Peça' ? 'selected' : ''}>Aguardando Peça</option>
            <option value="Resolvida" ${state.filtroStatus === 'Resolvida' ? 'selected' : ''}>Resolvidas</option>
          </select>

          <select id="filtro-prioridade" class="form-select">
            <option value="Todas" ${state.filtroPrioridade === 'Todas' ? 'selected' : ''}>Todas as Prioridades</option>
            <option value="Alta" ${state.filtroPrioridade === 'Alta' ? 'selected' : ''}>Alta Prioridade</option>
            <option value="Média" ${state.filtroPrioridade === 'Média' ? 'selected' : ''}>Média Prioridade</option>
            <option value="Baixa" ${state.filtroPrioridade === 'Baixa' ? 'selected' : ''}>Baixa Prioridade</option>
          </select>
        </div>
      </div>

      <!-- Tabela Principal -->
      <div class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Equipamento</th>
                <th>Descrição do Problema</th>
                <th>Tipo</th>
                <th>Prioridade</th>
                <th>Status</th>
                <th>Custo Total</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${ordensFiltradas.length === 0 ? `
                <tr><td colspan="8" class="table-empty">Nenhuma ordem encontrada para os filtros selecionados.</td></tr>
              ` : ordensFiltradas.map(o => `
                <tr>
                  <td><strong>${formatarCodigoOS(o.id)}</strong></td>
                  <td>
                    <div class="table-cell-title">${escapar(o.maquina_nome)}</div>
                    <div class="table-cell-sub">${escapar(o.maquina_codigo)} · ${escapar(o.maquina_setor)}</div>
                  </td>
                  <td>
                    <div class="table-cell-desc" title="${escapar(o.descricao)}">${escapar(o.descricao)}</div>
                    <div class="table-cell-sub">Aberto em: ${formatarData(o.data_abertura, true)}</div>
                  </td>
                  <td><span class="tipo-tag">${escapar(o.tipo)}</span></td>
                  <td>${renderizarBadgeStatus(o.prioridade)}</td>
                  <td>${renderizarBadgeStatus(o.status)}</td>
                  <td>${formatarMoeda(o.custo_total_centavos)}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn-secondary btn-xs" data-action="ver-ordem" data-id="${o.id}">
                        Visualizar
                      </button>
                      ${o.status !== 'Resolvida' ? `
                        <button class="btn btn-primary btn-xs" data-action="atender-ordem" data-id="${o.id}">
                          Atender / Fechar
                        </button>
                      ` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}
