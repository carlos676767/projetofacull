import { state } from '../state.js';
import { formatarNumero, renderizarBadgeStatus, escapar } from '../utils/formatters.js';

export function renderMaquinas() {
  const busca = state.termoBusca.toLowerCase();

  const maquinasFiltradas = state.maquinas.filter(m => {
    if (busca) {
      const matchCod = m.codigo.toLowerCase().includes(busca);
      const matchNom = m.nome.toLowerCase().includes(busca);
      const matchSet = m.setor.toLowerCase().includes(busca);
      if (!matchCod && !matchNom && !matchSet) return false;
    }
    return true;
  });

  return `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Equipamentos e Máquinas</h1>
          <p class="page-subtitle">Parque de máquinas, controle de horímetros e status operacional.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-nova-maquina">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Novo Equipamento
          </button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input 
            type="text" 
            id="filtro-busca" 
            placeholder="Buscar por código, nome da máquina ou setor..." 
            value="${escapar(state.termoBusca)}" 
          />
        </div>
      </div>

      <div class="cards-grid">
        ${maquinasFiltradas.length === 0 ? `
          <div class="empty-state-full card">Nenhum equipamento encontrado.</div>
        ` : maquinasFiltradas.map(m => `
          <div class="machine-card card">
            <div class="machine-card-header">
              <div>
                <span class="machine-tag">${escapar(m.codigo)}</span>
                <h3 class="machine-name">${escapar(m.nome)}</h3>
                <span class="machine-sector">${escapar(m.setor)}</span>
              </div>
              <div>
                ${renderizarBadgeStatus(m.status)}
              </div>
            </div>

            <div class="machine-card-body">
              <div class="horimetro-box">
                <span class="horimetro-label">Horímetro Acumulado</span>
                <span class="horimetro-valor">${formatarNumero(m.horas)} <small>horas</small></span>
              </div>
            </div>

            <div class="machine-card-actions">
              <button class="btn btn-secondary btn-sm" data-action="modal-atualizar-horas" data-id="${m.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                Atualizar Horas
              </button>
              <button class="btn btn-secondary btn-sm" data-action="modal-nova-ordem-maquina" data-id="${m.id}">
                Abrir OS
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
