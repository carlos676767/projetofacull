import { db } from './database.js';

export const UsuarioModel = {
  listarTodos() {
    return db.prepare('SELECT id, nome, email, cargo, ativo FROM usuarios ORDER BY nome ASC').all();
  },

  buscarPorId(id) {
    return db.prepare('SELECT id, nome, email, cargo, ativo FROM usuarios WHERE id = ?').get(id);
  },

  buscarPorEmail(email) {
    return db.prepare('SELECT id, nome, email, cargo, ativo FROM usuarios WHERE LOWER(email) = LOWER(?)').get(email);
  },

  inserir({ nome, email, cargo, ativo = 1 }) {
    const stmt = db.prepare('INSERT INTO usuarios (nome, email, cargo, ativo) VALUES (?, ?, ?, ?)');
    const resultado = stmt.run(nome, email, cargo, ativo ? 1 : 0);
    return this.buscarPorId(resultado.lastInsertRowid);
  }
};
