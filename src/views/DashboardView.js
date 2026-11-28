import { state } from '../state.js';
import { formatarNumero, formatarMoeda, formatarCodigoOS, renderizarBadgeStatus, escapar } from '../utils/formatters.js';

export function renderDashboard() {
  const kpis = state.relatorio?.kpis || {
    ordensAtivas: 0,
    operando: 0,
    totalMaquinas: 0,
    paradas: 0,
    emManutencao: 0,
    tempoMedioMinutos: 0,
    custoTotalCentavos: 0
  };

  const taxaDisponibilidade = kpis.totalMaquinas > 0 
    ? Math.round((kpis.operando / kpis.totalMaquinas) * 100) 
    : 100;

  const ordensRecentes = state.ordens.slice(0, 5);
  const maquinasEmAlerta = state.maquinas.filter(m => m.status !== 'Operando');

  return `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Painel Geral de Manutenção</h1>
          <p class="page-subtitle">Acompanhamento operacional, horímetros e indicadores de confiabilidade fabril.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-nova-ordem">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Nova Ordem de Serviço
          </button>
        </div>
      </div>

      <!-- Indicadores Operacionais (KPIs) -->
      <div class="kpi-grid">
        <div class="kpi-card" data-action="navegar-ordens" style="cursor: pointer;">
          <div class="kpi-icon-wrap icon-blue">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>
          </div>
          <div class="kpi-content">
            <span class="kpi-label">Ordens de Serviço Abertas</span>
            <div class="kpi-value">${kpis.ordensAtivas}</div>
            <span class="kpi-hint">${kpis.ordensUrgentes || 0} chamados de alta prioridade</span>
          </div>
        </div>

        <div class="kpi-card" data-action="navegar-maquinas" style="cursor: pointer;">
          <div class="kpi-icon-wrap icon-green">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </div>
          <div class="kpi-content">
            <span class="kpi-label">Disponibilidade Operacional</span>
            <div class="kpi-value">${taxaDisponibilidade}%</div>
            <span class="kpi-hint">${kpis.operando} de ${kpis.totalMaquinas} máquinas em operação</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon-wrap icon-amber">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="kpi-content">
            <span class="kpi-label">MTTR (Tempo Médio de Reparo)</span>
            <div class="kpi-value">${kpis.tempoMedioMinutos} min</div>
            <span class="kpi-hint">${kpis.ordensResolvidas || 0} ordens concluídas</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon-wrap icon-slate">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          </div>
          <div class="kpi-content">
            <span class="kpi-label">Custo Total em Manutenção</span>
            <div class="kpi-value">${formatarMoeda(kpis.custoTotalCentavos)}</div>
            <span class="kpi-hint">Serviços e sobressalentes aplicados</span>
          </div>
        </div>
      </div>

      <!-- Grade de Informações -->
      <div class="dashboard-grid">
        <!-- Ordens Recentes -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Ordens de Serviço Recentes</h2>
              <p class="card-subtitle">Últimos registros de manutenção cadastrados no SQLite.</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="navegar-ordens">Ver Todas</button>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Equipamento</th>
                  <th>Tipo</th>
                  <th>Prioridade</th>
                  <th>Status</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                ${ordensRecentes.length === 0 ? `
                  <tr><td colspan="6" class="table-empty">Nenhuma ordem de serviço cadastrada.</td></tr>
                ` : ordensRecentes.map(o => `
                  <tr>
                    <td><strong>${formatarCodigoOS(o.id)}</strong></td>
                    <td>
                      <div class="table-cell-title">${escapar(o.maquina_nome)}</div>
                      <div class="table-cell-sub">${escapar(o.maquina_setor || '')}</div>
                    </td>
                    <td><span class="tipo-tag">${escapar(o.tipo)}</span></td>
                    <td>${renderizarBadgeStatus(o.prioridade)}</td>
                    <td>${renderizarBadgeStatus(o.status)}</td>
                    <td>
                      <button class="btn btn-secondary btn-xs" data-action="ver-ordem" data-id="${o.id}">
                        Detalhes
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Equipamentos em Alerta -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Equipamentos em Alerta</h2>
              <p class="card-subtitle">Máquinas que demandam suporte imediato.</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="navegar-maquinas">Ver Parque</button>
          </div>

          <div class="attention-list">
            ${maquinasEmAlerta.length === 0 ? `
              <div class="empty-state-card">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <p>Todos os equipamentos fabris estão operando normalmente!</p>
              </div>
            ` : maquinasEmAlerta.map(m => `
              <div class="attention-item">
                <div class="attention-info">
                  <div class="attention-title">${escapar(m.nome)} <span class="machine-tag">${escapar(m.codigo)}</span></div>
                  <div class="attention-meta">Setor: ${escapar(m.setor)} · Horímetro: ${formatarNumero(m.horas)}h</div>
                </div>
                <div>
                  ${renderizarBadgeStatus(m.status)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}
