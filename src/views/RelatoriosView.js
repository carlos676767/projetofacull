import { state } from '../state.js';
import { formatarNumero, formatarMoeda, escapar } from '../utils/formatters.js';

export function renderRelatorios() {
  const dados = state.relatorio || { kpis: {}, porMaquina: [] };
  const kpis = dados.kpis || {};
  const maquinas = dados.porMaquina || [];

  return `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Relatórios e Indicadores Gerenciais</h1>
          <p class="page-subtitle">Desempenho histórico, tempo médio de reparo (MTTR) e custos consolidados.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" data-action="exportar-csv">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Exportar Relatório CSV
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-content">
            <span class="kpi-label">Ordens Concluídas</span>
            <div class="kpi-value">${kpis.ordensResolvidas || 0}</div>
            <span class="kpi-hint">De um total de ${kpis.totalOrdens || 0} chamados</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-content">
            <span class="kpi-label">MTTR (Tempo Médio de Reparo)</span>
            <div class="kpi-value">${kpis.tempoMedioMinutos || 0} min</div>
            <span class="kpi-hint">Tempo médio até a solução</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-content">
            <span class="kpi-label">Investimento Total em Manutenção</span>
            <div class="kpi-value">${formatarMoeda(kpis.custoTotalCentavos)}</div>
            <span class="kpi-hint">Mão de obra e insumos somados</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Confiabilidade por Equipamento</h2>
            <p class="card-subtitle">Análise individual de quebras, ordens atendidas e custos por máquina.</p>
          </div>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Equipamento</th>
                <th>Setor</th>
                <th>Horímetro</th>
                <th>Falhas Corretivas</th>
                <th>OS Resolvidas</th>
                <th>Tempo Médio</th>
                <th>Custo Total</th>
              </tr>
            </thead>
            <tbody>
              ${maquinas.length === 0 ? `
                <tr><td colspan="8" class="table-empty">Nenhum dado disponível.</td></tr>
              ` : maquinas.map(m => `
                <tr>
                  <td><strong>${escapar(m.codigo)}</strong></td>
                  <td>
                    <div class="table-cell-title">${escapar(m.nome)}</div>
                  </td>
                  <td>${escapar(m.setor)}</td>
                  <td>${formatarNumero(m.horas)}h</td>
                  <td>
                    <span class="stock-value ${m.falhas > 3 ? 'stock-low' : ''}">${m.falhas} ocorrências</span>
                  </td>
                  <td>${m.resolvidas}</td>
                  <td>${m.tempoMedioMinutos ? `${m.tempoMedioMinutos} min` : '-'}</td>
                  <td><strong>${formatarMoeda(m.custo)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}
