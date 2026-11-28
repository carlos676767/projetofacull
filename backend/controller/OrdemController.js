import { ManutencaoService } from '../service/ManutencaoService.js';
import { Validators } from '../utils/validators.js';

export const OrdemController = {
  listar(req, res) {
    try {
      const ordens = ManutencaoService.listarOrdens();
      res.json(ordens);
    } catch (erro) {
      res.status(500).json({ erro: erro.message });
    }
  },

  buscarPorId(req, res) {
    try {
      const ordem = ManutencaoService.buscarOrdemPorId(req.params.id);
      res.json(ordem);
    } catch (erro) {
      res.status(404).json({ erro: erro.message });
    }
  },

  criar(req, res) {
    try {
      const validacao = Validators.validarAberturaOrdem(req.body);
      if (!validacao.valido) {
        return res.status(400).json({ erro: validacao.erros.join(' ') });
      }

      const novaOrdem = ManutencaoService.abrirOrdem(req.body);
      res.status(201).json(novaOrdem);
    } catch (erro) {
      res.status(400).json({ erro: erro.message });
    }
  },

  atualizarStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, tecnico_id, servico_realizado, mao_obra_centavos, pecas } = req.body;

      if (!status) {
        return res.status(400).json({ erro: 'O status da ordem de serviço é obrigatório.' });
      }

      if (status === 'Resolvida') {
        const validacao = Validators.validarConclusaoOrdem({ servico_realizado, mao_obra_centavos, pecas });
        if (!validacao.valido) {
          return res.status(400).json({ erro: validacao.erros.join(' ') });
        }
      }

      const ordemAtualizada = ManutencaoService.atualizarStatusOrdem(id, {
        status,
        tecnico_id,
        servico_realizado,
        mao_obra_centavos,
        pecas
      });

      res.json(ordemAtualizada);
    } catch (erro) {
      res.status(400).json({ erro: erro.message });
    }
  }
};
