import { ManutencaoService } from '../service/ManutencaoService.js';

export const RelatorioController = {
  obterResumo(req, res) {
    try {
      const relatorio = ManutencaoService.gerarRelatorioResumo();
      res.json(relatorio);
    } catch (erro) {
      res.status(500).json({ erro: erro.message });
    }
  }
};
