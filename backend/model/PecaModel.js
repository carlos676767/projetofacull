import { db } from './database.js';

export const PecaModel = {
  listarTodas() {
    return db.prepare('SELECT id, codigo, nome, estoque, estoque_minimo, custo_centavos FROM pecas ORDER BY nome ASC').all();
  },

  buscarPorId(id) {
    return db.prepare('SELECT id, codigo, nome, estoque, estoque_minimo, custo_centavos FROM pecas WHERE id = ?').get(id);
  },

  buscarPorCodigo(codigo) {
    return db.prepare('SELECT id, codigo, nome, estoque, estoque_minimo, custo_centavos FROM pecas WHERE LOWER(codigo) = LOWER(?)').get(codigo);
  },

  inserir({ codigo, nome, estoque = 0, estoque_minimo = 0, custo_centavos = 0 }) {
    const stmt = db.prepare('INSERT INTO pecas (codigo, nome, estoque, estoque_minimo, custo_centavos) VALUES (?, ?, ?, ?, ?)');
    const resultado = stmt.run(codigo, nome, estoque, estoque_minimo, custo_centavos);
    return this.buscarPorId(resultado.lastInsertRowid);
  },

  reduzirEstoque(id, quantidade) {
    db.prepare('UPDATE pecas SET estoque = estoque - ? WHERE id = ?').run(quantidade, id);
    return this.buscarPorId(id);
  }
};
