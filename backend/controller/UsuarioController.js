import { ManutencaoService } from '../service/ManutencaoService.js';
import { Validators } from '../utils/validators.js';

export const UsuarioController = {
  listar(req, res) {
    try {
      const usuarios = ManutencaoService.listarUsuarios();
      res.json(usuarios);
    } catch (erro) {
      res.status(500).json({ erro: erro.message });
    }
  },

  criar(req, res) {
    try {
      const validacao = Validators.validarUsuario(req.body);
      if (!validacao.valido) {
        return res.status(400).json({ erro: validacao.erros.join(' ') });
      }

      const novoUsuario = ManutencaoService.cadastrarUsuario(req.body);
      res.status(201).json(novoUsuario);
    } catch (erro) {
      res.status(400).json({ erro: erro.message });
    }
  }
};
