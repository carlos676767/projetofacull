import { ManutencaoService } from '../service/ManutencaoService.js';
import { Validators } from '../utils/validators.js';

export const PecaController = {
  listar(req, res) {
    try {
      const pecas = ManutencaoService.listarPecas();
      res.json(pecas);
    } catch (erro) {
      res.status(500).json({ erro: erro.message });
    }
  },

  criar(req, res) {
    try {
      const validacao = Validators.validarPeca(req.body);
      if (!validacao.valido) {
        return res.status(400).json({ erro: validacao.erros.join(' ') });
      }

      const novaPeca = ManutencaoService.cadastrarPeca(req.body);
      res.status(201).json(novaPeca);
    } catch (erro) {
      res.status(400).json({ erro: erro.message });
    }
  }
};
