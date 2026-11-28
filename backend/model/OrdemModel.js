import { db } from './database.js';

export const OrdemModel = {
  listarTodas() {
    return db.prepare(`
      SELECT 
        o.id,
        o.tipo,
        o.status,
        o.prioridade,
        o.maquina_parada,
        o.maquina_id,
        o.operador_id,
        o.tecnico_id,
        o.plano_id,
        o.data_abertura,
        o.data_fechamento,
        o.descricao,
        o.servico_realizado,
        o.mao_obra_centavos,
        m.nome AS maquina_nome,
        m.codigo AS maquina_codigo,
        m.setor AS maquina_setor,
        u_op.nome AS operador_nome,
        u_tec.nome AS tecnico_nome
      FROM ordens o
      LEFT JOIN maquinas m ON o.maquina_id = m.id
      LEFT JOIN usuarios u_op ON o.operador_id = u_op.id
      LEFT JOIN usuarios u_tec ON o.tecnico_id = u_tec.id
      ORDER BY o.data_abertura DESC, o.id DESC
    `).all();
  },

  buscarPorId(id) {
    const ordem = db.prepare(`
      SELECT 
        o.id,
        o.tipo,
        o.status,
        o.prioridade,
        o.maquina_parada,
        o.maquina_id,
        o.operador_id,
        o.tecnico_id,
        o.plano_id,
        o.data_abertura,
        o.data_fechamento,
        o.descricao,
        o.servico_realizado,
        o.mao_obra_centavos,
        m.nome AS maquina_nome,
        m.codigo AS maquina_codigo,
        m.setor AS maquina_setor,
        u_op.nome AS operador_nome,
        u_tec.nome AS tecnico_nome
      FROM ordens o
      LEFT JOIN maquinas m ON o.maquina_id = m.id
      LEFT JOIN usuarios u_op ON o.operador_id = u_op.id
      LEFT JOIN usuarios u_tec ON o.tecnico_id = u_tec.id
      WHERE o.id = ?
    `).get(id);

    if (!ordem) return null;

    const pecasConsumidas = db.prepare(`
      SELECT 
        op.id,
        op.peca_id,
        op.quantidade,
        op.custo_unitario_centavos,
        p.nome AS peca_nome,
        p.codigo AS peca_codigo
      FROM ordens_pecas op
      JOIN pecas p ON op.peca_id = p.id
      WHERE op.ordem_id = ?
    `).all(id);

    const historico = db.prepare(`
      SELECT 
        h.id,
        h.status,
        h.data_registro,
        h.usuario_id,
        u.nome AS usuario_nome
      FROM ordens_historico h
      LEFT JOIN usuarios u ON h.usuario_id = u.id
      WHERE h.ordem_id = ?
      ORDER BY h.data_registro ASC, h.id ASC
    `).all(id);

    return {
      ...ordem,
      maquina_parada: Boolean(ordem.maquina_parada),
      pecas: pecasConsumidas,
      historico
    };
  },

  listarPecasConsumidas() {
    return db.prepare(`
      SELECT ordem_id, peca_id, quantidade, custo_unitario_centavos
      FROM ordens_pecas
    `).all();
  },

  inserir({
    tipo = 'Corretiva',
    status = 'Aberta',
    prioridade = 'Média',
    maquina_parada = false,
    maquina_id,
    operador_id = null,
    plano_id = null,
    data_abertura,
    descricao
  }) {
    const stmt = db.prepare(`
      INSERT INTO ordens (
        tipo, status, prioridade, maquina_parada, maquina_id, operador_id,
        plano_id, data_abertura, descricao, servico_realizado, mao_obra_centavos
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '', 0)
    `);

    const resultado = stmt.run(
      tipo,
      status,
      prioridade,
      maquina_parada ? 1 : 0,
      maquina_id,
      operador_id,
      plano_id,
      data_abertura,
      descricao
    );

    return resultado.lastInsertRowid;
  },

  atualizarStatus(id, { status, tecnico_id }) {
    db.prepare(`
      UPDATE ordens 
      SET status = ?, tecnico_id = COALESCE(?, tecnico_id)
      WHERE id = ?
    `).run(status, tecnico_id, id);
  },

  finalizarOrdem(id, { status, tecnico_id, servico_realizado, mao_obra_centavos, data_fechamento }) {
    db.prepare(`
      UPDATE ordens 
      SET status = ?, tecnico_id = ?, servico_realizado = ?, mao_obra_centavos = ?, data_fechamento = ?
      WHERE id = ?
    `).run(status, tecnico_id, servico_realizado, mao_obra_centavos, data_fechamento, id);
  },

  inserirPecaConsumo(ordem_id, peca_id, quantidade, custo_unitario_centavos) {
    db.prepare(`
      INSERT INTO ordens_pecas (ordem_id, peca_id, quantidade, custo_unitario_centavos)
      VALUES (?, ?, ?, ?)
    `).run(ordem_id, peca_id, quantidade, custo_unitario_centavos);
  },

  inserirHistorico(ordem_id, status, data_registro, usuario_id) {
    db.prepare(`
      INSERT INTO ordens_historico (ordem_id, status, data_registro, usuario_id)
      VALUES (?, ?, ?, ?)
    `).run(ordem_id, status, data_registro, usuario_id);
  }
};
