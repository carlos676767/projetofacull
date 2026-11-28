import { state } from '../state.js';
import { formatarNumero, formatarCodigoOS, escapar } from '../utils/formatters.js';

export function renderPreventivas() {
  const busca = state.termoBusca.toLowerCase();

  const planosFiltrados = state.planos.filter(p => {
    if (busca) {
      const matchNom = (p.maquina_nome || '').toLowerCase().includes(busca);
      const matchCod = (p.maquina_codigo || '').toLowerCase().includes(busca);
      const matchTar = (p.tarefa || '').toLowerCase().includes(busca);
      if (!matchNom && !matchCod && !matchTar) return false;
    }
    return true;
  });

  return `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Planos de Manutenção Preventiva</h1>
          <p class="page-subtitle">Programação periódica de revisões preventivas baseada nas horas de operação.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-novo-plano">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Novo Plano Preventivo
          </button>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Equipamento</th>
                <th>Tarefa Programada</th>
                <th>Intervalo</th>
                <th>Horímetro Atual</th>
                <th>Próxima Revisão</th>
                <th>Situação da Revisão</th>
              </tr>
            </thead>
            <tbody>
              ${planosFiltrados.length === 0 ? `
                <tr><td colspan="6" class="table-empty">Nenhum plano preventivo cadastrado.</td></tr>
              ` : planosFiltrados.map(p => {
                const restante = p.restante ?? 0;
                const percentual = Math.min(100, Math.round(((p.intervalo_horas - restante) / p.intervalo_horas) * 100));
                const vencido = restante === 0;

                return `
                  <tr>
                    <td>
                      <div class="table-cell-title">${escapar(p.maquina_nome)}</div>
                      <div class="table-cell-sub">${escapar(p.maquina_codigo)} · ${escapar(p.maquina_setor)}</div>
                    </td>
                    <td><strong>${escapar(p.tarefa)}</strong></td>
                    <td>A cada ${formatarNumero(p.intervalo_horas)}h</td>
                    <td>${formatarNumero(p.maquina_horas)}h</td>
                    <td>
                      <div>Meta: <strong>${formatarNumero(p.proxima_hora)}h</strong></div>
                      <div class="progress-bar-wrap">
                        <div class="progress-bar ${vencido ? 'bar-danger' : 'bar-primary'}" style="width: ${percentual}%"></div>
                      </div>
                      <small class="progress-subtext">${vencido ? 'Meta atingida' : `Faltam ${formatarNumero(restante)}h`}</small>
                    </td>
                    <td>
                      ${p.ordem_ativa_id ? `
                        <button class="btn btn-secondary btn-xs" data-action="ver-ordem" data-id="${p.ordem_ativa_id}">
                          ${formatarCodigoOS(p.ordem_ativa_id)} (Em Andamento)
                        </button>
                      ` : vencido ? `
                        <span class="badge badge-danger"><span class="badge-dot"></span>Revisão Vencida</span>
                      ` : `
                        <span class="badge badge-success"><span class="badge-dot"></span>Em Dia</span>
                      `}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}
