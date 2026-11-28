import { Router } from 'express';
import { UsuarioController } from '../controller/UsuarioController.js';
import { MaquinaController } from '../controller/MaquinaController.js';
import { PecaController } from '../controller/PecaController.js';
import { PlanoController } from '../controller/PlanoController.js';
import { OrdemController } from '../controller/OrdemController.js';
import { RelatorioController } from '../controller/RelatorioController.js';

const router = Router();

// Usuários
router.get('/usuarios', UsuarioController.listar);
router.post('/usuarios', UsuarioController.criar);

// Máquinas e Equipamentos
router.get('/maquinas', MaquinaController.listar);
router.get('/maquinas/:id', MaquinaController.buscarPorId);
router.post('/maquinas', MaquinaController.criar);
router.patch('/maquinas/:id/horas', MaquinaController.atualizarHoras);

// Almoxarifado / Peças
router.get('/pecas', PecaController.listar);
router.post('/pecas', PecaController.criar);

// Planos de Manutenção Preventiva
router.get('/planos', PlanoController.listar);
router.post('/planos', PlanoController.criar);

// Ordens de Serviço
router.get('/ordens', OrdemController.listar);
router.get('/ordens/:id', OrdemController.buscarPorId);
router.post('/ordens', OrdemController.criar);
router.patch('/ordens/:id/status', OrdemController.atualizarStatus);

// Indicadores e Relatórios
router.get('/relatorios/resumo', RelatorioController.obterResumo);

export default router;
