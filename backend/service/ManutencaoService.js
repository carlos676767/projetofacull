/**
 * Camada de Serviço - Regras de Negócio da Aplicação (PT-BR)
 * Toda a lógica de negócio fica concentrada aqui.
 */

import { MaquinaModel } from '../model/MaquinaModel.js';
import { OrdemModel } from '../model/OrdemModel.js';
import { PlanoModel } from '../model/PlanoModel.js';
import { PecaModel } from '../model/PecaModel.js';
import { UsuarioModel } from '../model/UsuarioModel.js';

export const ManutencaoService = {
  // ==========================================
  // REGRAS DE NEGÓCIO DE MÁQUINAS
  // ==========================================

  listarMaquinas() {
    const maquinas = MaquinaModel.listarTodas();
    const ordens = OrdemModel.listarTodas();
    const ordensAtivas = ordens.filter(o => o.status !== 'Resolvida');

    return maquinas.map(m => {
      const ativas = ordensAtivas.filter(o => o.maquina_id === m.id);
      let status = 'Operando';
      if (ativas.some(o => o.status === 'Em Manutenção')) {
        status = 'Em Manutenção';
      } else if (ativas.some(o => o.maquina_parada)) {
        status = 'Parada';
      }
      return { ...m, status };
    });
  },

  buscarMaquinaPorId(id) {
    const maquina = MaquinaModel.buscarPorId(id);
    if (!maquina) throw new Error('Máquina não encontrada.');

    const ordens = OrdemModel.listarTodas();
    const ativas = ordens.filter(o => o.maquina_id === Number(id) && o.status !== 'Resolvida');

    let status = 'Operando';
    if (ativas.some(o => o.status === 'Em Manutenção')) {
      status = 'Em Manutenção';
    } else if (ativas.some(o => o.maquina_parada)) {
      status = 'Parada';
    }

    return { ...maquina, status };
  },

  cadastrarMaquina({ codigo, nome, setor, horas = 0 }) {
    const existente = MaquinaModel.buscarPorCodigo(codigo);
    if (existente) {
      throw new Error(`Já existe uma máquina cadastrada com o código "${codigo}".`);
    }

    return MaquinaModel.inserir({
      codigo: codigo.trim().toUpperCase(),
      nome: nome.trim(),
      setor: setor.trim(),
      horas: Number(horas) || 0
    });
  },

  /**
   * Atualização de horímetro e gatilho de manutenção preventiva automática
   */
  atualizarHorimetro(id, novasHoras) {
    const maquina = this.buscarMaquinaPorId(id);
    const maquinaAtualizada = MaquinaModel.atualizarHoras(id, novasHoras);

    // REGRA DE NEGÓCIO: Checa planos preventivos vencidos sem ordem aberta
    const planos = this.listarPlanos();
    const planosVencidos = planos.filter(
      p => p.maquina_id === Number(id) && !p.ordem_ativa_id && (novasHoras >= p.proxima_hora)
    );

    let preventivasGeradas = 0;
    for (const plano of planosVencidos) {
      this.abrirOrdem({
        tipo: 'Preventiva',
        descricao: `Manutenção Preventiva programada: ${plano.tarefa}`,
        maquina_id: Number(id),
        plano_id: plano.id,
        prioridade: 'Média',
        maquina_parada: false
      });
      preventivasGeradas++;
    }

    return {
      maquina: maquinaAtualizada,
      preventivasGeradas
    };
  },

  // ==========================================
  // REGRAS DE NEGÓCIO DE ORDENS DE SERVIÇO
  // ==========================================

  listarOrdens() {
    const ordens = OrdemModel.listarTodas();
    const consumos = OrdemModel.listarPecasConsumidas();

    return ordens.map(o => {
      const pecasDaOrdem = consumos.filter(c => c.ordem_id === o.id);
      const custoPecas = pecasDaOrdem.reduce((total, p) => total + (p.quantidade * p.custo_unitario_centavos), 0);
      return {
        ...o,
        maquina_parada: Boolean(o.maquina_parada),
        custo_total_centavos: o.mao_obra_centavos + custoPecas
      };
    });
  },

  buscarOrdemPorId(id) {
    const ordem = OrdemModel.buscarPorId(id);
    if (!ordem) throw new Error('Ordem de serviço não encontrada.');

    const custoPecas = (ordem.pecas || []).reduce((total, p) => total + (p.quantidade * p.custo_unitario_centavos), 0);
    return {
      ...ordem,
      custo_total_centavos: ordem.mao_obra_centavos + custoPecas
    };
  },

  abrirOrdem({ maquina_id, descricao, tipo = 'Corretiva', prioridade = 'Média', maquina_parada = false, operador_id = null, plano_id = null }) {
    this.buscarMaquinaPorId(maquina_id);

    if (operador_id) {
      const op = UsuarioModel.buscarPorId(operador_id);
      if (!op) throw new Error('Operador informado não encontrado.');
    }

    const agora = new Date().toISOString();
    const novaOrdemId = OrdemModel.inserir({
      tipo,
      status: 'Aberta',
      prioridade,
      maquina_parada: Boolean(maquina_parada),
      maquina_id: Number(maquina_id),
      operador_id: operador_id ? Number(operador_id) : null,
      plano_id: plano_id ? Number(plano_id) : null,
      data_abertura: agora,
      descricao: descricao.trim()
    });

    OrdemModel.inserirHistorico(novaOrdemId, 'Aberta', agora, operador_id);
    return this.buscarOrdemPorId(novaOrdemId);
  },

  /**
   * Transição de status da OS e baixa em estoque quando Resolvida
   */
  atualizarStatusOrdem(id, { status, tecnico_id, servico_realizado, mao_obra_centavos = 0, pecas = [] }) {
    const ordem = this.buscarOrdemPorId(id);

    if (ordem.status === 'Resolvida') {
      throw new Error('Esta ordem de serviço já foi finalizada e não pode ser reaberta.');
    }

    const agora = new Date().toISOString();

    if (status === 'Resolvida') {
      // 1. Validar estoque de cada peça
      for (const item of pecas) {
        const peca = PecaModel.buscarPorId(item.peca_id);
        if (!peca) throw new Error(`Peça de código ID ${item.peca_id} não cadastrada.`);
        if (peca.estoque < item.quantidade) {
          throw new Error(`Estoque insuficiente de "${peca.nome}". Saldo: ${peca.estoque}, Requisitado: ${item.quantidade}.`);
        }
      }

      // 2. Dar baixa no estoque e registrar o consumo
      for (const item of pecas) {
        const peca = PecaModel.buscarPorId(item.peca_id);
        OrdemModel.inserirPecaConsumo(id, item.peca_id, item.quantidade, peca.custo_centavos);
        PecaModel.reduzirEstoque(item.peca_id, item.quantidade);
      }

      // 3. Finalizar a OS
      OrdemModel.finalizarOrdem(id, {
        status: 'Resolvida',
        tecnico_id: tecnico_id ? Number(tecnico_id) : null,
        servico_realizado: servico_realizado.trim(),
        mao_obra_centavos: Number(mao_obra_centavos) || 0,
        data_fechamento: agora
      });

      // 4. Se for vinculada a um plano preventivo, recalcula a próxima revisão
      if (ordem.plano_id) {
        const plano = PlanoModel.buscarPorId(ordem.plano_id);
        if (plano) {
          const maquina = MaquinaModel.buscarPorId(plano.maquina_id);
          const novaProximaHora = (maquina ? maquina.horas : 0) + plano.intervalo_horas;
          PlanoModel.atualizarProximaHora(plano.id, novaProximaHora);
        }
      }
    } else {
      // Atualização de status intermediário
      OrdemModel.atualizarStatus(id, {
        status,
        tecnico_id: tecnico_id ? Number(tecnico_id) : null
      });
    }

    // Registra entrada na trilha de auditoria/histórico
    OrdemModel.inserirHistorico(id, status, agora, tecnico_id);
    return this.buscarOrdemPorId(id);
  },

  // ==========================================
  // REGRAS DE NEGÓCIO DE PLANOS PREVENTIVOS
  // ==========================================

  listarPlanos() {
    const planos = PlanoModel.listarTodos();
    const ordens = OrdemModel.listarTodas();
    const ordensAtivas = ordens.filter(o => o.status !== 'Resolvida' && o.plano_id);

    return planos.map(p => {
      const ordemAtiva = ordensAtivas.find(o => o.plano_id === p.id);
      const restante = Math.max(0, p.proxima_hora - p.maquina_horas);
      return {
        ...p,
        restante,
        ordem_ativa_id: ordemAtiva ? ordemAtiva.id : null
      };
    }).sort((a, b) => a.restante - b.restante || a.id - b.id);
  },

  criarPlano({ maquina_id, tarefa, intervalo_horas, proxima_hora }) {
    const maquina = this.buscarMaquinaPorId(maquina_id);
    const intervalo = Number(intervalo_horas);
    const proxima = proxima_hora ? Number(proxima_hora) : (maquina.horas + intervalo);

    const novoPlano = PlanoModel.inserir({
      maquina_id: Number(maquina_id),
      tarefa: tarefa.trim(),
      intervalo_horas: intervalo,
      proxima_hora: proxima
    });

    // Se o plano já nascer vencido perante o horímetro, abre a preventiva
    if (proxima <= maquina.horas) {
      this.abrirOrdem({
        tipo: 'Preventiva',
        descricao: `Manutenção Preventiva inicial: ${novoPlano.tarefa}`,
        maquina_id: Number(maquina_id),
        plano_id: novoPlano.id,
        prioridade: 'Média',
        maquina_parada: false
      });
    }

    return novoPlano;
  },

  // ==========================================
  // REGRAS DE NEGÓCIO DE PEÇAS / ESTOQUE
  // ==========================================

  listarPecas() {
    return PecaModel.listarTodas();
  },

  buscarPecaPorId(id) {
    const peca = PecaModel.buscarPorId(id);
    if (!peca) throw new Error('Peça não encontrada no almoxarifado.');
    return peca;
  },

  cadastrarPeca({ codigo, nome, estoque = 0, estoque_minimo = 0, custo_centavos = 0 }) {
    const existente = PecaModel.buscarPorCodigo(codigo);
    if (existente) {
      throw new Error(`Já existe uma peça com o código "${codigo}".`);
    }

    return PecaModel.inserir({
      codigo: codigo.trim().toUpperCase(),
      nome: nome.trim(),
      estoque: Number(estoque) || 0,
      estoque_minimo: Number(estoque_minimo) || 0,
      custo_centavos: Number(custo_centavos) || 0
    });
  },

  // ==========================================
  // REGRAS DE NEGÓCIO DE USUÁRIOS
  // ==========================================

  listarUsuarios() {
    return UsuarioModel.listarTodos();
  },

  cadastrarUsuario({ nome, email, cargo, ativo = 1 }) {
    const existente = UsuarioModel.buscarPorEmail(email);
    if (existente) {
      throw new Error(`Já existe um usuário com o e-mail "${email}".`);
    }

    return UsuarioModel.inserir({
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      cargo,
      ativo: ativo ? 1 : 0
    });
  },

  // ==========================================
  // REGRAS DE NEGÓCIO DE RELATÓRIOS
  // ==========================================

  gerarRelatorioResumo() {
    const ordens = this.listarOrdens();
    const maquinas = this.listarMaquinas();
    const pecas = this.listarPecas();

    const abertas = ordens.filter(o => o.status !== 'Resolvida');
    const resolvidas = ordens.filter(o => o.status === 'Resolvida');
    const urgentes = abertas.filter(o => o.prioridade === 'Alta');

    const operando = maquinas.filter(m => m.status === 'Operando').length;
    const emManutencao = maquinas.filter(m => m.status === 'Em Manutenção').length;
    const paradas = maquinas.filter(m => m.status === 'Parada').length;

    // MTTR (Tempo Médio de Atendimento em minutos)
    let somaMinutos = 0;
    let totalComTempo = 0;
    for (const o of resolvidas) {
      if (o.data_abertura && o.data_fechamento) {
        const diffMs = new Date(o.data_fechamento) - new Date(o.data_abertura);
        if (diffMs > 0) {
          somaMinutos += diffMs / (1000 * 60);
          totalComTempo++;
        }
      }
    }
    const tempoMedioMinutos = totalComTempo > 0 ? Math.round(somaMinutos / totalComTempo) : 0;

    const custoTotalCentavos = ordens.reduce((acc, o) => acc + (o.custo_total_centavos || 0), 0);

    const porMaquina = maquinas.map(m => {
      const ordensDaMaquina = ordens.filter(o => o.maquina_id === m.id);
      const falhasCorretivas = ordensDaMaquina.filter(o => o.tipo === 'Corretiva').length;
      const resolvidasDaMaquina = ordensDaMaquina.filter(o => o.status === 'Resolvida');
      const custo = ordensDaMaquina.reduce((acc, o) => acc + (o.custo_total_centavos || 0), 0);

      let min = 0;
      let qtd = 0;
      for (const o of resolvidasDaMaquina) {
        if (o.data_abertura && o.data_fechamento) {
          const diff = new Date(o.data_fechamento) - new Date(o.data_abertura);
          if (diff > 0) {
            min += diff / (1000 * 60);
            qtd++;
          }
        }
      }

      return {
        id: m.id,
        codigo: m.codigo,
        nome: m.nome,
        setor: m.setor,
        horas: m.horas,
        status: m.status,
        totalOrdens: ordensDaMaquina.length,
        falhas: falhasCorretivas,
        resolvidas: resolvidasDaMaquina.length,
        tempoMedioMinutos: qtd > 0 ? Math.round(min / qtd) : null,
        custo
      };
    }).sort((a, b) => b.falhas - a.falhas || b.custo - a.custo);

    return {
      kpis: {
        totalOrdens: ordens.length,
        ordensAtivas: abertas.length,
        ordensResolvidas: resolvidas.length,
        ordensUrgentes: urgentes.length,
        totalMaquinas: maquinas.length,
        operando,
        emManutencao,
        paradas,
        tempoMedioMinutos,
        custoTotalCentavos,
        totalPecas: pecas.length
      },
      porMaquina
    };
  }
};
