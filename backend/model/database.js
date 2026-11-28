import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'database.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');

/**
 * Criação das tabelas do banco de dados em Português (PT-BR)
 */
export function inicializarBanco() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      cargo TEXT NOT NULL,
      ativo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS maquinas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo TEXT NOT NULL UNIQUE,
      nome TEXT NOT NULL,
      setor TEXT NOT NULL,
      horas INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pecas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo TEXT NOT NULL UNIQUE,
      nome TEXT NOT NULL,
      estoque INTEGER NOT NULL DEFAULT 0,
      estoque_minimo INTEGER NOT NULL DEFAULT 0,
      custo_centavos INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS planos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      maquina_id INTEGER NOT NULL,
      tarefa TEXT NOT NULL,
      intervalo_horas INTEGER NOT NULL,
      proxima_hora INTEGER NOT NULL,
      FOREIGN KEY (maquina_id) REFERENCES maquinas(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ordens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT NOT NULL DEFAULT 'Corretiva',
      status TEXT NOT NULL DEFAULT 'Aberta',
      prioridade TEXT NOT NULL DEFAULT 'Média',
      maquina_parada INTEGER NOT NULL DEFAULT 0,
      maquina_id INTEGER NOT NULL,
      operador_id INTEGER,
      tecnico_id INTEGER,
      plano_id INTEGER,
      data_abertura TEXT NOT NULL,
      data_fechamento TEXT,
      descricao TEXT NOT NULL,
      servico_realizado TEXT DEFAULT '',
      mao_obra_centavos INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (maquina_id) REFERENCES maquinas(id) ON DELETE CASCADE,
      FOREIGN KEY (operador_id) REFERENCES usuarios(id) ON DELETE SET NULL,
      FOREIGN KEY (tecnico_id) REFERENCES usuarios(id) ON DELETE SET NULL,
      FOREIGN KEY (plano_id) REFERENCES planos(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS ordens_pecas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ordem_id INTEGER NOT NULL,
      peca_id INTEGER NOT NULL,
      quantidade INTEGER NOT NULL DEFAULT 1,
      custo_unitario_centavos INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (ordem_id) REFERENCES ordens(id) ON DELETE CASCADE,
      FOREIGN KEY (peca_id) REFERENCES pecas(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS ordens_historico (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ordem_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      data_registro TEXT NOT NULL,
      usuario_id INTEGER,
      FOREIGN KEY (ordem_id) REFERENCES ordens(id) ON DELETE CASCADE,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
    );
  `);

  const totalUsuarios = db.prepare('SELECT COUNT(*) as count FROM usuarios').get().count;
  if (totalUsuarios === 0) {
    povoarBancoInicial();
  }
}

/**
 * Povoamento de dados iniciais realistas da indústria em PT-BR
 */
function povoarBancoInicial() {
  console.log('[SQLite] Populando banco inicial de dados em Português...');

  // 1. Usuários
  const usuarios = [
    { nome: 'Carlos Silva', email: 'carlos.silva@metalmaq.com.br', cargo: 'Supervisor', ativo: 1 },
    { nome: 'Ana Costa', email: 'ana.costa@metalmaq.com.br', cargo: 'Operador', ativo: 1 },
    { nome: 'Luís Torres', email: 'luis.torres@metalmaq.com.br', cargo: 'Técnico', ativo: 1 },
    { nome: 'Helena Ruiz', email: 'helena.ruiz@metalmaq.com.br', cargo: 'Administrador', ativo: 1 },
    { nome: 'Paulo Rios', email: 'paulo.rios@metalmaq.com.br', cargo: 'Técnico', ativo: 1 },
    { nome: 'Rosa Lima', email: 'rosa.lima@metalmaq.com.br', cargo: 'Operador', ativo: 1 }
  ];

  const stmtUser = db.prepare('INSERT INTO usuarios (nome, email, cargo, ativo) VALUES (?, ?, ?, ?)');
  for (const u of usuarios) {
    stmtUser.run(u.nome, u.email, u.cargo, u.ativo);
  }

  // 2. Máquinas e Equipamentos
  const maquinas = [
    { codigo: 'PH-001', nome: 'Prensa Hidráulica 01', setor: 'Estampagem', horas: 1240 },
    { codigo: 'PH-002', nome: 'Prensa Hidráulica 02', setor: 'Estampagem', horas: 2100 },
    { codigo: 'PH-003', nome: 'Prensa Hidráulica 03', setor: 'Estampagem', horas: 1560 },
    { codigo: 'PH-004', nome: 'Prensa Excêntrica 04', setor: 'Estampagem', horas: 890 },
    { codigo: 'CNC-001', nome: 'Torno CNC 01', setor: 'Usinagem', horas: 2890 },
    { codigo: 'CNC-002', nome: 'Torno CNC 02', setor: 'Usinagem', horas: 3240 },
    { codigo: 'CNC-003', nome: 'Centro de Usinagem CNC 03', setor: 'Usinagem', horas: 1780 },
    { codigo: 'FR-001', nome: 'Fresadora Vertical 01', setor: 'Usinagem', horas: 4120 },
    { codigo: 'FR-002', nome: 'Fresadora Universal 02', setor: 'Usinagem', horas: 3560 },
    { codigo: 'CP-001', nome: 'Compressor Parafuso 01', setor: 'Utilidades e Infraestrutura', horas: 978 },
    { codigo: 'CP-002', nome: 'Compressor Parafuso 02', setor: 'Utilidades e Infraestrutura', horas: 1450 },
    { codigo: 'CB-001', nome: 'Esteira Transportadora 01', setor: 'Montagem', horas: 1820 },
    { codigo: 'CB-002', nome: 'Esteira Transportadora 02', setor: 'Montagem', horas: 2150 },
    { codigo: 'CB-003', nome: 'Esteira de Roletes 03', setor: 'Montagem', horas: 940 },
    { codigo: 'CB-004', nome: 'Esteira Modular 04', setor: 'Montagem', horas: 2605 },
    { codigo: 'SL-001', nome: 'Célula de Solda Robotizada 01', setor: 'Soldagem', horas: 1980 },
    { codigo: 'SL-002', nome: 'Célula de Solda Robotizada 02', setor: 'Soldagem', horas: 2420 },
    { codigo: 'CL-001', nome: 'Corte a Laser Fibra Óptica 01', setor: 'Corte a Laser', horas: 1650 },
    { codigo: 'PT-001', nome: 'Cabine de Pintura Eletrostática', setor: 'Pintura', horas: 1120 },
    { codigo: 'TR-001', nome: 'Tratamento Térmico Forno 01', setor: 'Caldeiraria', horas: 3100 }
  ];

  const stmtMachine = db.prepare('INSERT INTO maquinas (codigo, nome, setor, horas) VALUES (?, ?, ?, ?)');
  for (const m of maquinas) {
    stmtMachine.run(m.codigo, m.nome, m.setor, m.horas);
  }

  // 3. Peças do Almoxarifado
  const pecas = [
    { codigo: 'RD-6205', nome: 'Rolamento Blindado 6205-2RS', estoque: 52, estoque_minimo: 10, custo_centavos: 2450 },
    { codigo: 'RT-4060', nome: 'Retentor de Borracha Nitrílica 40x60x10', estoque: 34, estoque_minimo: 8, custo_centavos: 1800 },
    { codigo: 'VL-DIR4', nome: 'Válvula Solenoide Direcional Hidráulica 24V', estoque: 11, estoque_minimo: 4, custo_centavos: 14500 },
    { codigo: 'CR-500', nome: 'Correia de Transmissão Dentada 500H', estoque: 26, estoque_minimo: 6, custo_centavos: 3200 },
    { codigo: 'FA-02', nome: 'Filtro Coalescente de Ar Comprimido', estoque: 40, estoque_minimo: 10, custo_centavos: 1550 },
    { codigo: 'SN-IND', nome: 'Sensor de Proximidade Indutivo M12', estoque: 18, estoque_minimo: 5, custo_centavos: 6800 }
  ];

  const stmtPiece = db.prepare('INSERT INTO pecas (codigo, nome, estoque, estoque_minimo, custo_centavos) VALUES (?, ?, ?, ?, ?)');
  for (const p of pecas) {
    stmtPiece.run(p.codigo, p.nome, p.estoque, p.estoque_minimo, p.custo_centavos);
  }

  // 4. Planos Preventivos
  const planos = [
    { maquina_id: 3, tarefa: 'Lubrificação de mancais e alinhamento do pistão', intervalo_horas: 200, proxima_hora: 1600 },
    { maquina_id: 6, tarefa: 'Troca de insertos, verificação de folga no fuso CNC', intervalo_horas: 300, proxima_hora: 3300 },
    { maquina_id: 10, tarefa: 'Substituição de óleo sintético e filtro de ar', intervalo_horas: 250, proxima_hora: 1000 },
    { maquina_id: 15, tarefa: 'Inspeção de tensão e rolamentos da correia', intervalo_horas: 400, proxima_hora: 2800 },
    { maquina_id: 8, tarefa: 'Checagem de lubrificação centralizada e folgas', intervalo_horas: 500, proxima_hora: 4200 }
  ];

  const stmtPlan = db.prepare('INSERT INTO planos (maquina_id, tarefa, intervalo_horas, proxima_hora) VALUES (?, ?, ?, ?)');
  for (const pl of planos) {
    stmtPlan.run(pl.maquina_id, pl.tarefa, pl.intervalo_horas, pl.proxima_hora);
  }

  // 5. Ordens de Serviço
  const dataHoje = new Date();
  const formatarIso = (diasAtras, horasAtras = 0) => {
    const d = new Date(dataHoje);
    d.setDate(d.getDate() - diasAtras);
    d.setHours(d.getHours() - horasAtras);
    return d.toISOString();
  };

  const ordens = [
    {
      tipo: 'Corretiva',
      status: 'Resolvida',
      prioridade: 'Alta',
      maquina_parada: 1,
      maquina_id: 3,
      operador_id: 2,
      tecnico_id: 3,
      data_abertura: formatarIso(12, 4),
      data_fechamento: formatarIso(12, 1),
      descricao: 'Vazamento de fluido hidráulico pelo retentor da haste principal da prensa.',
      servico_realizado: 'Substituição do retentor 40x60 e reaperto das mangueiras de pressão. Testado sob carga nominal.',
      mao_obra_centavos: 12000,
      pecas: [{ peca_id: 2, quantidade: 2, custo_unitario_centavos: 1800 }]
    },
    {
      tipo: 'Corretiva',
      status: 'Resolvida',
      prioridade: 'Média',
      maquina_parada: 0,
      maquina_id: 6,
      operador_id: 6,
      tecnico_id: 5,
      data_abertura: formatarIso(8, 6),
      data_fechamento: formatarIso(8, 3),
      descricao: 'Ruído vibratório na placa de fixação durante usinagem em alta rotação.',
      servico_realizado: 'Desmontagem, limpeza do fuso e troca do rolamento de apoio 6205.',
      mao_obra_centavos: 15000,
      pecas: [{ peca_id: 1, quantidade: 1, custo_unitario_centavos: 2450 }]
    },
    {
      tipo: 'Preventiva',
      status: 'Resolvida',
      prioridade: 'Média',
      maquina_parada: 0,
      maquina_id: 10,
      operador_id: null,
      tecnico_id: 3,
      plano_id: 3,
      data_abertura: formatarIso(5, 5),
      data_fechamento: formatarIso(5, 2),
      descricao: 'Manutenção Preventiva: Troca de óleo sintético e filtro de ar.',
      servico_realizado: 'Drenagem do óleo, limpeza do reservatório e troca do filtro de ar micrônico.',
      mao_obra_centavos: 8000,
      pecas: [{ peca_id: 5, quantidade: 2, custo_unitario_centavos: 1550 }]
    },
    {
      tipo: 'Corretiva',
      status: 'Em Manutenção',
      prioridade: 'Alta',
      maquina_parada: 1,
      maquina_id: 15,
      operador_id: 2,
      tecnico_id: 5,
      data_abertura: formatarIso(1, 2),
      data_fechamento: null,
      descricao: 'Esteira travada com motor aquecendo. Correia desalinhada e partida.',
      servico_realizado: '',
      mao_obra_centavos: 0,
      pecas: []
    },
    {
      tipo: 'Corretiva',
      status: 'Aberta',
      prioridade: 'Média',
      maquina_parada: 0,
      maquina_id: 8,
      operador_id: 6,
      tecnico_id: null,
      data_abertura: formatarIso(0, 3),
      data_fechamento: null,
      descricao: 'Sensor de fim de curso do eixo Y falhando intermitentemente.',
      servico_realizado: '',
      mao_obra_centavos: 0,
      pecas: []
    },
    {
      tipo: 'Preventiva',
      status: 'Aberta',
      prioridade: 'Média',
      maquina_parada: 0,
      maquina_id: 3,
      operador_id: null,
      tecnico_id: null,
      plano_id: 1,
      data_abertura: formatarIso(0, 1),
      data_fechamento: null,
      descricao: 'Manutenção Preventiva: Lubrificação de mancais e alinhamento do pistão',
      servico_realizado: '',
      mao_obra_centavos: 0,
      pecas: []
    }
  ];

  const stmtOrder = db.prepare(`
    INSERT INTO ordens (
      tipo, status, prioridade, maquina_parada, maquina_id, operador_id,
      tecnico_id, plano_id, data_abertura, data_fechamento, descricao, servico_realizado, mao_obra_centavos
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const stmtConsumo = db.prepare(`
    INSERT INTO ordens_pecas (ordem_id, peca_id, quantidade, custo_unitario_centavos)
    VALUES (?, ?, ?, ?)
  `);

  const stmtHist = db.prepare(`
    INSERT INTO ordens_historico (ordem_id, status, data_registro, usuario_id)
    VALUES (?, ?, ?, ?)
  `);

  for (const o of ordens) {
    const res = stmtOrder.run(
      o.tipo,
      o.status,
      o.prioridade,
      o.maquina_parada,
      o.maquina_id,
      o.operador_id,
      o.tecnico_id || null,
      o.plano_id || null,
      o.data_abertura,
      o.data_fechamento,
      o.descricao,
      o.servico_realizado,
      o.mao_obra_centavos
    );

    const ordemId = res.lastInsertRowid;
    stmtHist.run(ordemId, 'Aberta', o.data_abertura, o.operador_id);

    if (o.status === 'Resolvida') {
      stmtHist.run(ordemId, 'Resolvida', o.data_fechamento, o.tecnico_id);
    } else if (o.status === 'Em Manutenção') {
      stmtHist.run(ordemId, 'Em Manutenção', o.data_abertura, o.tecnico_id);
    }

    if (Array.isArray(o.pecas)) {
      for (const p of o.pecas) {
        stmtConsumo.run(ordemId, p.peca_id, p.quantidade, p.custo_unitario_centavos);
      }
    }
  }

  console.log('[SQLite] Seed completo finalizado com sucesso!');
}
