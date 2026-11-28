import { db } from './database.js';

export const MaquinaModel = {
  listarTodas() {
    return db.prepare('SELECT id, codigo, nome, setor, horas FROM maquinas ORDER BY nome ASC').all();
  },

  buscarPorId(id) {
    return db.prepare('SELECT id, codigo, nome, setor, horas FROM maquinas WHERE id = ?').get(id);
  },

  buscarPorCodigo(codigo) {
    return db.prepare('SELECT id, codigo, nome, setor, horas FROM maquinas WHERE LOWER(codigo) = LOWER(?)').get(codigo);
  },

  inserir({ codigo, nome, setor, horas = 0 }) {
    const stmt = db.prepare('INSERT INTO maquinas (codigo, nome, setor, horas) VALUES (?, ?, ?, ?)');
    const resultado = stmt.run(codigo, nome, setor, horas);
    return this.buscarPorId(resultado.lastInsertRowid);
  },

  atualizarHoras(id, horas) {
    db.prepare('UPDATE maquinas SET horas = ? WHERE id = ?').run(horas, id);
    return this.buscarPorId(id);
  }
};
