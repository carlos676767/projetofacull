/**
 * Modais e Diálogos da Aplicação (Clean Code & PT-BR)
 */

import { state } from './state.js';
import { api } from './api.js';
import { formatarCodigoOS, formatarMoeda, formatarData, renderizarBadgeStatus, escapar } from './utils/formatters.js';

const dialogElemento = document.getElementById('modal-dialog');

export function fecharModal() {
  if (dialogElemento && dialogElemento.open) {
    dialogElemento.close();
  }
}

function exibirDialog(titulo, corpoHtml) {
  dialogElemento.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <h2 class="modal-title" id="dialog-title">${titulo}</h2>
        <button class="modal-close-btn" data-action="fechar-modal" aria-label="Fechar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="modal-body">
        ${corpoHtml}
      </div>
    </div>
  `;
  if (!dialogElemento.open) {
    dialogElemento.showModal();
  }
}

// 1. Modal: Nova Ordem de Serviço
export function modalNovaOrdem(maquinaIdInicial = null) {
  const operadores = state.usuarios.filter(u => u.cargo === 'Operador' && u.ativo);
  const maquinas = state.maquinas;

  const html = `
    <form id="form-nova-ordem" class="form-grid">
      <div class="form-group">
        <label for="campo-maquina" class="form-label">Equipamento com Falha *</label>
        <select id="campo-maquina" name="maquina_id" class="form-select" required>
          <option value="">Selecione uma máquina...</option>
          ${maquinas.map(m => `
            <option value="${m.id}" ${Number(maquinaIdInicial) === m.id ? 'selected' : ''}>
              ${escapar(m.codigo)} - ${escapar(m.nome)} (${escapar(m.setor)})
            </option>
          `).join('')}
        </select>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-tipo" class="form-label">Tipo de Intervenção</label>
          <select id="campo-tipo" name="tipo" class="form-select">
            <option value="Corretiva" selected>Corretiva (Avaria / Quebra)</option>
            <option value="Preventiva">Preventiva (Revisão Periódica)</option>
          </select>
        </div>

        <div class="form-group">
          <label for="campo-prioridade" class="form-label">Prioridade</label>
          <select id="campo-prioridade" name="prioridade" class="form-select">
            <option value="Alta">Alta (Parada ou Risco Crítico)</option>
            <option value="Média" selected>Média (Normal de Operação)</option>
            <option value="Baixa">Baixa (Pode Aguardar Janela)</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label for="campo-operador" class="form-label">Operador Solicitante</label>
        <select id="campo-operador" name="operador_id" class="form-select">
          <option value="">Selecione o operador solicitante...</option>
          ${operadores.map(u => `
            <option value="${u.id}">${escapar(u.nome)}</option>
          `).join('')}
        </select>
      </div>

      <div class="form-group">
        <label class="form-checkbox-label">
          <input type="checkbox" name="maquina_parada" value="1">
          <span>O equipamento está totalmente parado por conta desta falha?</span>
        </label>
      </div>

      <div class="form-group">
        <label for="campo-descricao" class="form-label">Descrição Detalhada do Problema *</label>
        <textarea id="campo-descricao" name="descricao" class="form-textarea" rows="3" required placeholder="Relate ruídos anormais, superaquecimento, vazamentos ou mensagens no painel..."></textarea>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Abrir Chamado</button>
      </div>
    </form>
  `;

  exibirDialog('Abrir Nova Ordem de Serviço', html);
}

// 2. Modal: Detalhes da Ordem de Serviço
export async function modalDetalhesOrdem(ordemId) {
  try {
    const o = await api.buscarOrdem(ordemId);

    const html = `
      <div class="order-details-grid">
        <div class="detail-header-card">
          <div class="detail-header-top">
            <div>
              <span class="detail-os-code">${formatarCodigoOS(o.id)}</span>
              <h3 class="detail-machine-title">${escapar(o.maquina_nome)} (${escapar(o.maquina_codigo)})</h3>
              <span class="detail-sector">Setor: ${escapar(o.maquina_setor)}</span>
            </div>
            <div class="detail-badges">
              ${renderizarBadgeStatus(o.status)}
              ${renderizarBadgeStatus(o.prioridade)}
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4 class="detail-section-title">Descrição da Falha</h4>
          <p class="detail-text-box">${escapar(o.descricao)}</p>
          <div class="detail-meta-row">
            <span><strong>Aberto por:</strong> ${escapar(o.operador_nome || 'Sistema / Preventiva')}</span>
            <span><strong>Data:</strong> ${formatarData(o.data_abertura, true)}</span>
          </div>
        </div>

        ${o.servico_realizado ? `
          <div class="detail-section">
            <h4 class="detail-section-title">Laudo do Serviço Executado</h4>
            <p class="detail-text-box detail-service-box">${escapar(o.servico_realizado)}</p>
            <div class="detail-meta-row">
              <span><strong>Técnico Responsável:</strong> ${escapar(o.tecnico_nome || 'Não informado')}</span>
              <span><strong>Concluído em:</strong> ${formatarData(o.data_fechamento, true)}</span>
            </div>
          </div>
        ` : ''}

        ${o.pecas && o.pecas.length > 0 ? `
          <div class="detail-section">
            <h4 class="detail-section-title">Sobressalentes Consumidos do Almoxarifado</h4>
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Peça</th>
                    <th>Quantidade</th>
                    <th>Valor Unitário</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${o.pecas.map(p => `
                    <tr>
                      <td>${escapar(p.peca_codigo)}</td>
                      <td>${escapar(p.peca_nome)}</td>
                      <td>${p.quantidade} un</td>
                      <td>${formatarMoeda(p.custo_unitario_centavos)}</td>
                      <td><strong>${formatarMoeda(p.quantidade * p.custo_unitario_centavos)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}

        <div class="detail-summary-card">
          <div class="summary-line">
            <span>Mão de Obra Técnica:</span>
            <strong>${formatarMoeda(o.mao_obra_centavos)}</strong>
          </div>
          <div class="summary-line summary-total">
            <span>Custo Total Consolidado:</span>
            <strong>${formatarMoeda(o.custo_total_centavos)}</strong>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="fechar-modal">Fechar</button>
          ${o.status !== 'Resolvida' ? `
            <button type="button" class="btn btn-primary" data-action="atender-ordem" data-id="${o.id}">
              Atender / Concluir OS
            </button>
          ` : ''}
        </div>
      </div>
    `;

    exibirDialog(`Detalhes da Ordem ${formatarCodigoOS(o.id)}`, html);
  } catch (err) {
    alert('Erro ao carregar detalhes: ' + err.message);
  }
}

// 3. Modal: Atender / Concluir Ordem de Serviço
export async function modalAtenderOrdem(ordemId) {
  try {
    const o = await api.buscarOrdem(ordemId);
    const pecas = state.pecas;
    const tecnicos = state.usuarios.filter(u => u.cargo === 'Técnico' && u.ativo);

    const html = `
      <form id="form-atender-ordem" data-id="${o.id}" class="form-grid">
        <div class="detail-header-card" style="margin-bottom: 12px;">
          <strong>${formatarCodigoOS(o.id)} - ${escapar(o.maquina_nome)}</strong>
          <p style="font-size: 13px; color: #64748b; margin-top: 4px;">${escapar(o.descricao)}</p>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="campo-novo-status" class="form-label">Novo Status da OS *</label>
            <select id="campo-novo-status" name="status" class="form-select" required>
              <option value="Em Manutenção" ${o.status === 'Em Manutenção' ? 'selected' : ''}>Em Manutenção (Trabalhando)</option>
              <option value="Em Análise" ${o.status === 'Em Análise' ? 'selected' : ''}>Em Análise / Diagnóstico</option>
              <option value="Aguardando Peça" ${o.status === 'Aguardando Peça' ? 'selected' : ''}>Aguardando Peça</option>
              <option value="Resolvida">Resolvida (Finalizar Chamado)</option>
            </select>
          </div>

          <div class="form-group">
            <label for="campo-tecnico" class="form-label">Técnico Responsável *</label>
            <select id="campo-tecnico" name="tecnico_id" class="form-select" required>
              ${tecnicos.map(t => `
                <option value="${t.id}" ${t.id === (o.tecnico_id || state.usuarioAtivo?.id) ? 'selected' : ''}>
                  ${escapar(t.nome)}
                </option>
              `).join('')}
            </select>
          </div>
        </div>

        <div id="secao-encerramento" style="display: none; border-top: 1px solid #e2e8f0; padding-top: 14px; margin-top: 6px;">
          <h4 style="font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 12px;">Dados de Encerramento e Peças</h4>

          <div class="form-group">
            <label for="campo-servico" class="form-label">Laudo Técnico do Serviço Executado *</label>
            <textarea id="campo-servico" name="servico_realizado" class="form-textarea" rows="3" placeholder="Descreva os reparos, ajustes, lubrificação e testes realizados..."></textarea>
          </div>

          <div class="form-group">
            <label for="campo-mao-obra" class="form-label">Custo de Mão de Obra (em centavos de R$)</label>
            <input type="number" id="campo-mao-obra" name="mao_obra_centavos" class="form-input" value="0" min="0" placeholder="Ex: 8500 para R$ 85,00" />
            <small style="color: #64748b;">Exemplo: 5000 = R$ 50,00 | 12000 = R$ 120,00</small>
          </div>

          <div class="form-group">
            <label class="form-label">Peças Substituídas do Almoxarifado</label>
            <div id="lista-pecas-consumo"></div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-adicionar-peca-consumo" style="margin-top: 8px;">
              + Adicionar Peça do Estoque
            </button>
          </div>
        </div>

        <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Alterações</button>
        </div>
      </form>
    `;

    exibirDialog(`Atender Ordem ${formatarCodigoOS(o.id)}`, html);

    const selectStatus = document.getElementById('campo-novo-status');
    const secaoEncerramento = document.getElementById('secao-encerramento');
    const textareaServico = document.getElementById('campo-servico');

    const atualizarVisibilidade = () => {
      const isResolvida = selectStatus.value === 'Resolvida';
      secaoEncerramento.style.display = isResolvida ? 'block' : 'none';
      textareaServico.required = isResolvida;
    };

    selectStatus.addEventListener('change', atualizarVisibilidade);
    atualizarVisibilidade();

    const btnAddPeca = document.getElementById('btn-adicionar-peca-consumo');
    const containerPecas = document.getElementById('lista-pecas-consumo');

    btnAddPeca.addEventListener('click', () => {
      const linha = document.createElement('div');
      linha.className = 'peca-consumo-linha';
      linha.innerHTML = `
        <select class="form-select peca-consumo-id" required style="flex: 2;">
          <option value="">Selecione uma peça...</option>
          ${pecas.map(p => `
            <option value="${p.id}">${escapar(p.codigo)} - ${escapar(p.nome)} (Disponível: ${p.estoque} un)</option>
          `).join('')}
        </select>
        <input type="number" class="form-input peca-consumo-qtd" min="1" value="1" required style="width: 80px;" placeholder="Qtd" />
        <button type="button" class="btn-remover-linha btn btn-secondary btn-xs" style="color: #ef4444;">Remover</button>
      `;

      linha.querySelector('.btn-remover-linha').addEventListener('click', () => linha.remove());
      containerPecas.appendChild(linha);
    });

  } catch (err) {
    alert('Erro ao carregar ordem: ' + err.message);
  }
}

// 4. Modal: Atualizar Horímetro da Máquina
export function modalAtualizarHoras(maquinaId) {
  const m = state.maquinas.find(item => item.id === Number(maquinaId));
  if (!m) return;

  const html = `
    <form id="form-atualizar-horas" data-id="${m.id}" class="form-grid">
      <div class="form-group">
        <label class="form-label">Equipamento Selecionado</label>
        <div style="font-weight: 600; color: #1e293b;">${escapar(m.codigo)} - ${escapar(m.nome)}</div>
        <div style="font-size: 13px; color: #64748b;">Setor: ${escapar(m.setor)}</div>
      </div>

      <div class="form-group">
        <label for="campo-horas-atuais" class="form-label">Horímetro Atual</label>
        <input type="text" id="campo-horas-atuais" class="form-input" value="${m.horas} horas" disabled />
      </div>

      <div class="form-group">
        <label for="campo-novas-horas" class="form-label">Nova Leitura de Horas *</label>
        <input type="number" id="campo-novas-horas" name="horas" class="form-input" min="${m.horas}" value="${m.horas + 20}" required />
        <small style="color: #64748b;">A leitura deve ser maior ou igual ao horímetro anterior.</small>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Registrar Leitura</button>
      </div>
    </form>
  `;

  exibirDialog('Atualizar Horímetro do Equipamento', html);
}

// 5. Modal: Novo Equipamento
export function modalNovoEquipamento() {
  const html = `
    <form id="form-novo-equipamento" class="form-grid">
      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-cod-maq" class="form-label">Código do Ativo *</label>
          <input type="text" id="campo-cod-maq" name="codigo" class="form-input" placeholder="Ex: PH-004 ou CNC-003" required />
        </div>
        <div class="form-group">
          <label for="campo-setor-maq" class="form-label">Setor Fabril *</label>
          <input type="text" id="campo-setor-maq" name="setor" class="form-input" placeholder="Ex: Estampagem, Usinagem, Pintura" required />
        </div>
      </div>

      <div class="form-group">
        <label for="campo-nome-maq" class="form-label">Nome da Máquina *</label>
        <input type="text" id="campo-nome-maq" name="nome" class="form-input" placeholder="Ex: Prensa Hidráulica 04" required />
      </div>

      <div class="form-group">
        <label for="campo-horas-iniciais" class="form-label">Horímetro Inicial (horas)</label>
        <input type="number" id="campo-horas-iniciais" name="horas" class="form-input" value="0" min="0" />
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Cadastrar Equipamento</button>
      </div>
    </form>
  `;

  exibirDialog('Cadastrar Novo Equipamento', html);
}

// 6. Modal: Novo Plano Preventivo
export function modalNovoPlano() {
  const maquinas = state.maquinas;

  const html = `
    <form id="form-novo-plano" class="form-grid">
      <div class="form-group">
        <label for="campo-plano-maq" class="form-label">Equipamento Vinculado *</label>
        <select id="campo-plano-maq" name="maquina_id" class="form-select" required>
          <option value="">Selecione o equipamento...</option>
          ${maquinas.map(m => `
            <option value="${m.id}">${escapar(m.codigo)} - ${escapar(m.nome)}</option>
          `).join('')}
        </select>
      </div>

      <div class="form-group">
        <label for="campo-tarefa" class="form-label">Descrição da Tarefa Preventiva *</label>
        <input type="text" id="campo-tarefa" name="tarefa" class="form-input" placeholder="Ex: Troca de óleo lubrificante e reaperto de fixações" required />
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-intervalo" class="form-label">Intervalo de Revisão (horas) *</label>
          <input type="number" id="campo-intervalo" name="intervalo_horas" class="form-input" min="10" value="250" required />
        </div>
        <div class="form-group">
          <label for="campo-proxima-hora" class="form-label">Próxima Revisão na Hora (opcional)</label>
          <input type="number" id="campo-proxima-hora" name="proxima_hora" class="form-input" placeholder="Calculado automaticamente" />
        </div>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Salvar Plano Preventivo</button>
      </div>
    </form>
  `;

  exibirDialog('Cadastrar Plano de Manutenção Preventiva', html);
}

// 7. Modal: Nova Peça no Estoque
export function modalNovaPeca() {
  const html = `
    <form id="form-nova-peca" class="form-grid">
      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-cod-peca" class="form-label">Código da Peça *</label>
          <input type="text" id="campo-cod-peca" name="codigo" class="form-input" placeholder="Ex: RD-6205 ou VLV-02" required />
        </div>
        <div class="form-group">
          <label for="campo-nome-peca" class="form-label">Descrição / Nome do Insumo *</label>
          <input type="text" id="campo-nome-peca" name="nome" class="form-input" placeholder="Ex: Rolamento blindado 6205" required />
        </div>
      </div>

      <div class="form-row-3">
        <div class="form-group">
          <label for="campo-estoque-ini" class="form-label">Saldo Inicial</label>
          <input type="number" id="campo-estoque-ini" name="estoque" class="form-input" min="0" value="10" />
        </div>
        <div class="form-group">
          <label for="campo-estoque-min" class="form-label">Estoque Mínimo</label>
          <input type="number" id="campo-estoque-min" name="estoque_minimo" class="form-input" min="0" value="5" />
        </div>
        <div class="form-group">
          <label for="campo-custo-peca" class="form-label">Custo (centavos de R$)</label>
          <input type="number" id="campo-custo-peca" name="custo_centavos" class="form-input" min="0" value="3500" placeholder="3500 = R$ 35,00" />
        </div>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Cadastrar Peça</button>
      </div>
    </form>
  `;

  exibirDialog('Cadastrar Peça no Almoxarifado', html);
}

// 8. Modal: Novo Colaborador
export function modalNovoUsuario() {
  const html = `
    <form id="form-novo-usuario" class="form-grid">
      <div class="form-group">
        <label for="campo-nome-usu" class="form-label">Nome Completo *</label>
        <input type="text" id="campo-nome-usu" name="nome" class="form-input" placeholder="Ex: Carlos Eduardo Silva" required />
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-email-usu" class="form-label">E-mail Corporativo *</label>
          <input type="email" id="campo-email-usu" name="email" class="form-input" placeholder="usuario@metalmaq.com.br" required />
        </div>
        <div class="form-group">
          <label for="campo-cargo-usu" class="form-label">Cargo na Fábrica *</label>
          <select id="campo-cargo-usu" name="cargo" class="form-select" required>
            <option value="Operador">Operador de Produção</option>
            <option value="Técnico" selected>Técnico de Manutenção</option>
            <option value="Supervisor">Supervisor Industrial</option>
            <option value="Administrador">Administrador do Sistema</option>
          </select>
        </div>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Cadastrar Colaborador</button>
      </div>
    </form>
  `;

  exibirDialog('Cadastrar Novo Colaborador', html);
}

// 9. Modal: Alternar Perfil
export function modalTrocarUsuario() {
  const usuarios = state.usuarios;

  const html = `
    <div class="user-select-list">
      <p style="font-size: 14px; color: #64748b; margin-bottom: 12px;">
        Selecione o colaborador com o qual deseja navegar para simular perfis e permissões:
      </p>
      ${usuarios.map(u => `
        <div class="user-select-item ${u.id === state.usuarioAtivo?.id ? 'active' : ''}" data-action="selecionar-perfil" data-id="${u.id}">
          <div class="user-avatar">${u.nome.slice(0, 2).toUpperCase()}</div>
          <div style="flex: 1;">
            <div style="font-weight: 600; color: #1e293b;">${escapar(u.nome)}</div>
            <div style="font-size: 13px; color: #64748b;">${escapar(u.email)}</div>
          </div>
          <span class="role-badge role-${u.cargo.toLowerCase()}">${escapar(u.cargo)}</span>
        </div>
      `).join('')}
    </div>
  `;

  exibirDialog('Alternar Usuário Ativo', html);
}
