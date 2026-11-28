import { api } from './api.js';

/**
 * Gerenciamento de Estado Central da Aplicação (Clean Code)
 */
export const state = {
  paginaAtual: 'dashboard',
  usuarioAtivo: null,
  usuarios: [],
  maquinas: [],
  ordens: [],
  planos: [],
  pecas: [],
  relatorio: null,
  termoBusca: '',
  filtroStatus: 'Todos',
  filtroPrioridade: 'Todas',

  /**
   * Sincroniza todo o estado da interface com o banco SQLite via API
   */
  async sincronizar() {
    const [usuarios, maquinas, ordens, planos, pecas, relatorio] = await Promise.all([
      api.listarUsuarios(),
      api.listarMaquinas(),
      api.listarOrdens(),
      api.listarPlanos(),
      api.listarPecas(),
      api.obterResumo()
    ]);

    this.usuarios = usuarios;
    this.maquinas = maquinas;
    this.ordens = ordens;
    this.planos = planos;
    this.pecas = pecas;
    this.relatorio = relatorio;

    if (!this.usuarioAtivo && usuarios.length > 0) {
      this.usuarioAtivo = usuarios.find(u => u.cargo === 'Supervisor') || usuarios[0];
    }
  },

  definirUsuarioAtivo(id) {
    const usuario = this.usuarios.find(u => u.id === Number(id));
    if (usuario) {
      this.usuarioAtivo = usuario;
    }
  }
};
