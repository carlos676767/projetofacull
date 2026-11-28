# MaqControl · Sistema de Gestão de Manutenção Industrial

Projeto acadêmico de controle de manutenção industrial (corretiva e preventiva), controle de estoque de peças sobressalentes e cálculo de indicadores de confiabilidade (MTTR, custos acumulados e disponibilidade de equipamentos).

---

## 🏛️ Arquitetura do Projeto (Padrão MVC)

O sistema foi reestruturado seguindo rigorosamente a arquitetura em camadas **Model-View-Controller (MVC)** com separação de responsabilidades:

```
projetofacull/
├── backend/
│   ├── model/                  # CAMADA MODEL (Acesso e persistência de dados)
│   │   ├── database.js         # Inicialização do banco de dados SQLite nativo
│   │   ├── database.db         # Arquivo SQLite persistente
│   │   ├── UsuarioModel.js     # Consultas e inserções de usuários/equipe
│   │   ├── MaquinaModel.js     # Consultas e cálculo dinâmico de status das máquinas
│   │   ├── PecaModel.js        # Controle de almoxarifado e saldo de estoque
│   │   ├── PlanoModel.js       # Planos de preventiva e cálculo de horas restantes
│   │   └── OrdemModel.js       # Ordens de serviço, consumo de peças e histórico
│   │
│   ├── controller/             # CAMADA CONTROLLER (Controle de requisições e respostas HTTP)
│   │   ├── UsuarioController.js
│   │   ├── MaquinaController.js
│   │   ├── PecaController.js
│   │   ├── PlanoController.js
│   │   ├── OrdemController.js
│   │   └── RelatorioController.js
│   │
│   ├── service/                # CAMADA SERVICE (Regras de Negócio isoladas)
│   │   └── ManutencaoService.js # Regras de encerramento de OS, baixa de estoque, disparo de preventivas
│   │
│   ├── utils/                  # CAMADA UTILS (Validações de Formulários / Integridade)
│   │   └── validators.js       # Validação de regras e tipos (Skinny Controllers)
│   │
│   ├── routes/                 # Roteamento RESTful
│   │   └── apiRoutes.js        # Mapeamento limpo das rotas da API
│   │
│   └── server.js               # Servidor Express integrado
│
├── src/                        # CAMADA VIEW / FRONTEND (Interface Limpa e Profissional)
│   ├── api.js                  # Integração HTTP com a API Backend
│   ├── state.js                # Gerenciamento de estado da aplicação
│   ├── modals.js               # Modais e formulários com validação
│   ├── utils/
│   │   └── formatters.js       # Formatação monetária (R$), datas BR e badges
│   ├── views/                  # Telas modulares
│   │   ├── LayoutView.js       # Estrutura base (Sidebar + Header)
│   │   ├── DashboardView.js    # Painel geral com KPIs e alertas reais
│   │   ├── OrdensView.js       # Gestão de Ordens de Serviço com filtros
│   │   ├── MaquinasView.js     # Parque fabril e horímetros
│   │   ├── PreventivasView.js  # Planos periódicos e barras de progresso
│   │   ├── PecasView.js        # Almoxarifado e estoque mínimo
│   │   ├── RelatoriosView.js   # Histórico, MTTR, custos e exportação CSV
│   │   └── EquipeView.js       # Colaboradores e funções
│   ├── style.css               # Design System profissional e responsivo
│   └── main.js                 # Inicialização e roteamento por hash
│
├── index.html                  # Ponto de entrada HTML em Português
├── vite.config.js              # Configuração do Vite com proxy reverso para a API
└── package.json                # Dependências e scripts do projeto
```

---

## 🗄️ Banco de Dados (SQLite)

O banco de dados utilizado é o **SQLite** local (`backend/model/database.db`), utilizando o módulo de alta performance `node:sqlite` nativo do Node.js.

### Principais Tabelas:
1. `usuarios`: Cadastro de operadores, técnicos de manutenção e supervisores.
2. `maquinas`: Equipamentos fabris, horímetro acumulado e setor.
3. `piezas`: Almoxarifado de sobressalentes com estoque atual e estoque mínimo.
4. `planes`: Planos preventivos vinculados aos horímetros das máquinas.
5. `ordenes`: Chamados corretivos e preventivos de manutenção.
6. `ordenes_consumo`: Relação de peças baixadas do estoque por cada ordem.
7. `ordenes_historial`: Trilha de auditoria das mudanças de status de cada chamado.

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js instalado (versão 22 ou superior recomendada).

### 1. Iniciar o Backend (Servidor Express + SQLite)
Na pasta do projeto:
```bash
npm run server
```
O servidor estará ativo em: **http://localhost:3001**
- API Base: `http://localhost:3001/api`
- Se o projeto estiver compilado (`npm run build`), o frontend também pode ser acessado diretamente na porta `3001`.

### 2. Iniciar o Frontend em Modo de Desenvolvimento (Vite)
Em outro terminal (ou simultaneamente):
```bash
npm run dev
```
O Vite iniciará em: **http://localhost:5173** (com proxy automático para a API na porta 3001).

---

## ✨ Principais Funcionalidades
- **Painel Geral (Dashboard)**: Métricas de disponibilidade operacional, ordens urgentes e equipamentos parados.
- **Abertura de Chamados (OS)**: Registro de falhas corretivas com indicação de parada de máquina.
- **Atendimento Técnico e Baixa de Peças**: Mudança de status da OS, laudo do serviço realizado, apontamento de mão de obra e consumo com baixa automática no estoque SQLite.
- **Atualização de Horímetro com Gatilho Automático**: Ao atualizar o horímetro de uma máquina que atinge o intervalo de manutenção preventiva, o sistema gera automaticamente a respectiva Ordem Preventiva.
- **Relatórios Gerenciais**: Análise de falhas, custo total por equipamento e exportação em formato `.csv`.
