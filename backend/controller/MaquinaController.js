import { ManutencaoService } from '../service/ManutencaoService.js';
import { Validators } from '../utils/validators.js';

export const MaquinaController = {
  listar(req, res) {
    try {
      const maquinas = ManutencaoService.listarMaquinas();
      res.json(maquinas);
    } catch (erro) {
      res.status(500).json({ erro: erro.message });
    }
  },

  buscarPorId(req, res) {
    try {
      const maquina = ManutencaoService.buscarMaquinaPorId(req.params.id);
      res.json(maquina);
    } catch (erro) {
      res.status(404).json({ erro: erro.message });
    }
  },

  criar(req, res) {
    try {
      const validacao = Validators.validarMaquina(req.body);
      if (!validacao.valido) {
        return res.status(400).json({ erro: validacao.erros.join(' ') });
      }

      const novaMaquina = ManutencaoService.cadastrarMaquina(req.body);
      res.status(201).json(novaMaquina);
    } catch (erro) {
      res.status(400).json({ erro: erro.message });
    }
  },

  atualizarHoras(req, res) {
    try {
      const { id } = req.params;
      const maquina = ManutencaoService.buscarMaquinaPorId(id);

      const validacao = Validators.validarHorimetro(req.body.horas, maquina.horas);
      if (!validacao.valido) {
        return res.status(400).json({ erro: validacao.erros.join(' ') });
      }

      const resultado = ManutencaoService.atualizarHorimetro(id, validacao.horas);
      res.json(resultado);
    } catch (erro) {
      res.status(400).json({ erro: erro.message });
    }
  }
};
