/**
 * Validações de Entrada e Formulários (PT-BR)
 * Isola as checagens de tipos e formatos para manter os controllers enxutos.
 */

export const Validators = {
  validarUsuario({ nome, email, cargo }) {
    const erros = [];

    if (!nome || typeof nome !== 'string' || nome.trim().length < 3) {
      erros.push('O nome deve ter pelo menos 3 caracteres.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      erros.push('Informe um e-mail válido.');
    }

    const cargosValidos = ['Supervisor', 'Operador', 'Técnico', 'Administrador'];
    if (!cargo || !cargosValidos.includes(cargo)) {
      erros.push(`O cargo deve ser um dos seguintes: ${cargosValidos.join(', ')}.`);
    }

    return { valido: erros.length === 0, erros };
  },

  validarMaquina({ codigo, nome, setor, horas }) {
    const erros = [];

    if (!codigo || typeof codigo !== 'string' || codigo.trim().length < 2) {
      erros.push('O código do equipamento é obrigatório.');
    }

    if (!nome || typeof nome !== 'string' || nome.trim().length < 3) {
      erros.push('O nome do equipamento deve ter pelo menos 3 caracteres.');
    }

    if (!setor || typeof setor !== 'string' || setor.trim().length < 2) {
      erros.push('O setor do equipamento é obrigatório.');
    }

    if (horas !== undefined && horas !== null) {
      const h = Number(horas);
      if (isNaN(h) || h < 0) {
        erros.push('A leitura inicial de horas deve ser maior ou igual a zero.');
      }
    }

    return { valido: erros.length === 0, erros };
  },

  validarHorimetro(novasHoras, horasAtuais) {
    const erros = [];
    const h = Number(novasHoras);

    if (isNaN(h) || !Number.isFinite(h)) {
      erros.push('O valor informado para o horímetro deve ser um número.');
    } else if (h < horasAtuais) {
      erros.push(`A nova leitura (${h}h) não pode ser inferior ao horímetro atual (${horasAtuais}h).`);
    }

    return { valido: erros.length === 0, erros, horas: h };
  },

  validarPeca({ codigo, nome, estoque, estoque_minimo, custo_centavos }) {
    const erros = [];

    if (!codigo || typeof codigo !== 'string' || codigo.trim().length < 2) {
      erros.push('O código da peça é obrigatório.');
    }

    if (!nome || typeof nome !== 'string' || nome.trim().length < 2) {
      erros.push('O nome da peça é obrigatório.');
    }

    const est = Number(estoque ?? 0);
    if (isNaN(est) || est < 0) erros.push('O estoque deve ser maior ou igual a zero.');

    const min = Number(estoque_minimo ?? 0);
    if (isNaN(min) || min < 0) erros.push('O estoque mínimo deve ser maior ou igual a zero.');

    const custo = Number(custo_centavos ?? 0);
    if (isNaN(custo) || custo < 0) erros.push('O custo deve ser maior ou igual a zero.');

    return { valido: erros.length === 0, erros };
  },

  validarPlano({ maquina_id, tarefa, intervalo_horas }) {
    const erros = [];

    if (!maquina_id || isNaN(Number(maquina_id))) {
      erros.push('Selecione uma máquina para vincular ao plano preventivo.');
    }

    if (!tarefa || typeof tarefa !== 'string' || tarefa.trim().length < 4) {
      erros.push('A descrição da tarefa preventiva deve ter pelo menos 4 caracteres.');
    }

    const intervalo = Number(intervalo_horas);
    if (isNaN(intervalo) || intervalo <= 0) {
      erros.push('O intervalo de horas deve ser um número positivo maior que zero.');
    }

    return { valido: erros.length === 0, erros };
  },

  validarAberturaOrdem({ maquina_id, descricao, tipo = 'Corretiva', prioridade = 'Média' }) {
    const erros = [];

    if (!maquina_id || isNaN(Number(maquina_id))) {
      erros.push('Selecione um equipamento para abrir o chamado.');
    }

    if (!descricao || typeof descricao !== 'string' || descricao.trim().length < 5) {
      erros.push('A descrição da ocorrência deve conter pelo menos 5 caracteres.');
    }

    const tiposValidos = ['Corretiva', 'Preventiva'];
    if (!tiposValidos.includes(tipo)) {
      erros.push(`Tipo de ordem inválido. Permitidos: ${tiposValidos.join(', ')}.`);
    }

    const prioridadesValidas = ['Alta', 'Média', 'Baixa'];
    if (!prioridadesValidas.includes(prioridade)) {
      erros.push(`Prioridade inválida. Permitidas: ${prioridadesValidas.join(', ')}.`);
    }

    return { valido: erros.length === 0, erros };
  },

  validarConclusaoOrdem({ servico_realizado, mao_obra_centavos, pecas = [] }) {
    const erros = [];

    if (!servico_realizado || typeof servico_realizado !== 'string' || servico_realizado.trim().length < 5) {
      erros.push('Descreva o serviço técnico executado (mínimo 5 caracteres).');
    }

    const maoObra = Number(mao_obra_centavos ?? 0);
    if (isNaN(maoObra) || maoObra < 0) {
      erros.push('O valor de mão de obra deve ser maior ou igual a zero.');
    }

    if (Array.isArray(pecas)) {
      const pecasVistas = new Set();
      for (const item of pecas) {
        if (!item.peca_id || isNaN(Number(item.peca_id))) {
          erros.push('Identificador de peça inválido no consumo.');
        }
        if (pecasVistas.has(item.peca_id)) {
          erros.push('A mesma peça foi adicionada mais de uma vez.');
        }
        pecasVistas.add(item.peca_id);

        const qtd = Number(item.quantidade);
        if (isNaN(qtd) || qtd <= 0 || !Number.isInteger(qtd)) {
          erros.push('A quantidade de cada peça consumida deve ser um número inteiro positivo.');
        }
      }
    }

    return { valido: erros.length === 0, erros };
  }
};
