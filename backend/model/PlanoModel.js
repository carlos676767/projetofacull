import { db } from './database.js';

export const PlanoModel = {
  listarTodos() {
    return db.prepare(`
      SELECT 
        p.id, 
        p.maquina_id, 
        p.tarefa, 
        p.intervalo_horas, 
        p.proxima_hora,
        m.nome AS maquina_nome,
        m.codigo AS maquina_codigo,
        m.setor AS maquina_setor,
        m.horas AS maquina_horas
      FROM planos p
      JOIN maquinas m ON p.maquina_id = m.id
      ORDER BY p.id ASC
    `).all();
  },

  buscarPorId(id) {
    return db.prepare('SELECT id, maquina_id, tarefa, intervalo_horas, proxima_hora FROM planos WHERE id = ?').get(id);
  },

  inserir({ maquina_id, tarefa, intervalo_horas, proxima_hora }) {
    const stmt = db.prepare(`
      INSERT INTO planos (maquina_id, tarefa, intervalo_horas, proxima_hora)
      VALUES (?, ?, ?, ?)
    `);
    const resultado = stmt.run(maquina_id, tarefa, intervalo_horas, proxima_hora);
    return this.buscarPorId(resultado.lastInsertRowid);
  },

  atualizarProximaHora(id, proximaHora) {
    db.prepare('UPDATE planos SET proxima_hora = ? WHERE id = ?').run(proximaHora, id);
    return this.buscarPorId(id);
  }
};
