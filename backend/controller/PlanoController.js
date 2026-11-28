import { ManutencaoService } from '../service/ManutencaoService.js';
import { Validators } from '../utils/validators.js';

export const PlanoController = {
  listar(req, res) {
    try {
      const planos = ManutencaoService.listarPlanos();
      res.json(planos);
    } catch (erro) {
      res.status(500).json({ erro: erro.message });
    }
  },

  criar(req, res) {
    try {
      const validacao = Validators.validarPlano(req.body);
      if (!validacao.valido) {
        return res.status(400).json({ erro: validacao.erros.join(' ') });
      }

      const novoPlano = ManutencaoService.criarPlano(req.body);
      res.status(201).json(novoPlano);
    } catch (erro) {
      res.status(400).json({ erro: erro.message });
    }
  }
};
