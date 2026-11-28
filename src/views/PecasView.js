import { state } from '../state.js';
import { formatarNumero, formatarMoeda, escapar } from '../utils/formatters.js';

export function renderPecas() {
  const busca = state.termoBusca.toLowerCase();

  const pecasFiltradas = state.pecas.filter(p => {
    if (busca) {
      const matchCod = p.codigo.toLowerCase().includes(busca);
      const matchNom = p.nome.toLowerCase().includes(busca);
      if (!matchCod && !matchNom) return false;
    }
    return true;
  });

  return `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Almoxarifado e Peças de Reposição</h1>
          <p class="page-subtitle">Controle de insumos, saldo em estoque e alertas de estoque de segurança.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-nova-peca">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Nova Peça
          </button>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição do Item</th>
                <th>Saldo Atual</th>
                <th>Estoque Mínimo</th>
                <th>Custo Unitário</th>
                <th>Situação do Insumo</th>
              </tr>
            </thead>
            <tbody>
              ${pecasFiltradas.length === 0 ? `
                <tr><td colspan="6" class="table-empty">Nenhuma peça cadastrada.</td></tr>
              ` : pecasFiltradas.map(p => {
                const alerta = p.estoque <= p.estoque_minimo;

                return `
                  <tr>
                    <td><strong>${escapar(p.codigo)}</strong></td>
                    <td>
                      <div class="table-cell-title">${escapar(p.nome)}</div>
                    </td>
                    <td>
                      <span class="stock-value ${alerta ? 'stock-low' : ''}">${formatarNumero(p.estoque)} un</span>
                    </td>
                    <td>${formatarNumero(p.estoque_minimo)} un</td>
                    <td>${formatarMoeda(p.custo_centavos)}</td>
                    <td>
                      ${alerta ? `
                        <span class="badge badge-danger"><span class="badge-dot"></span>Estoque Crítico</span>
                      ` : `
                        <span class="badge badge-success"><span class="badge-dot"></span>Regular</span>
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
