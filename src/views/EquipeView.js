import { state } from '../state.js';
import { obterIniciais, escapar } from '../utils/formatters.js';

export function renderEquipe() {
  const busca = state.termoBusca.toLowerCase();

  const usuariosFiltrados = state.usuarios.filter(u => {
    if (busca) {
      const matchNom = u.nome.toLowerCase().includes(busca);
      const matchEml = u.email.toLowerCase().includes(busca);
      const matchCar = u.cargo.toLowerCase().includes(busca);
      if (!matchNom && !matchEml && !matchCar) return false;
    }
    return true;
  });

  return `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Equipe e Colaboradores</h1>
          <p class="page-subtitle">Operadores de linha, técnicos de manutenção e liderança industrial.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-novo-usuario">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
            Novo Colaborador
          </button>
        </div>
      </div>

      <div class="team-grid">
        ${usuariosFiltrados.length === 0 ? `
          <div class="empty-state-full card">Nenhum colaborador encontrado.</div>
        ` : usuariosFiltrados.map(u => `
          <div class="card team-card">
            <div class="team-card-avatar">${obterIniciais(u.nome)}</div>
            <div class="team-card-content">
              <h3 class="team-card-name">${escapar(u.nome)}</h3>
              <span class="team-card-email">${escapar(u.email)}</span>
              <div class="team-card-role">
                <span class="role-badge role-${u.cargo.toLowerCase()}">${escapar(u.cargo)}</span>
                <span class="status-indicator ${u.ativo ? 'status-active' : 'status-inactive'}">
                  ${u.ativo ? 'Ativo' : 'Inativo'}
                </span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
