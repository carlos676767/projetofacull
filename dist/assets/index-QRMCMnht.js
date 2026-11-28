(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))t(s);new MutationObserver(s=>{for(const n of s)if(n.type==="childList")for(const l of n.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&t(l)}).observe(document,{childList:!0,subtree:!0});function a(s){const n={};return s.integrity&&(n.integrity=s.integrity),s.referrerPolicy&&(n.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?n.credentials="include":s.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function t(s){if(s.ep)return;s.ep=!0;const n=a(s);fetch(s.href,n)}})();const O="/api";async function u(o,e={}){const a={headers:{"Content-Type":"application/json",...e.headers},...e},t=await fetch(`${O}${o}`,a),s=await t.json();if(!t.ok)throw new Error(s.erro||"Falha na comunicação com o servidor.");return s}const m={obterResumo:()=>u("/relatorios/resumo"),listarMaquinas:()=>u("/maquinas"),buscarMaquina:o=>u(`/maquinas/${o}`),cadastrarMaquina:o=>u("/maquinas",{method:"POST",body:JSON.stringify(o)}),atualizarHoras:(o,e)=>u(`/maquinas/${o}/horas`,{method:"PATCH",body:JSON.stringify({horas:e})}),listarOrdens:()=>u("/ordens"),buscarOrdem:o=>u(`/ordens/${o}`),abrirOrdem:o=>u("/ordens",{method:"POST",body:JSON.stringify(o)}),atualizarStatusOrdem:(o,e)=>u(`/ordens/${o}/status`,{method:"PATCH",body:JSON.stringify(e)}),listarPlanos:()=>u("/planos"),cadastrarPlano:o=>u("/planos",{method:"POST",body:JSON.stringify(o)}),listarPecas:()=>u("/pecas"),cadastrarPeca:o=>u("/pecas",{method:"POST",body:JSON.stringify(o)}),listarUsuarios:()=>u("/usuarios"),cadastrarUsuario:o=>u("/usuarios",{method:"POST",body:JSON.stringify(o)})},i={paginaAtual:"dashboard",usuarioAtivo:null,usuarios:[],maquinas:[],ordens:[],planos:[],pecas:[],relatorio:null,termoBusca:"",filtroStatus:"Todos",filtroPrioridade:"Todas",async sincronizar(){const[o,e,a,t,s,n]=await Promise.all([m.listarUsuarios(),m.listarMaquinas(),m.listarOrdens(),m.listarPlanos(),m.listarPecas(),m.obterResumo()]);this.usuarios=o,this.maquinas=e,this.ordens=a,this.planos=t,this.pecas=s,this.relatorio=n,!this.usuarioAtivo&&o.length>0&&(this.usuarioAtivo=o.find(l=>l.cargo==="Supervisor")||o[0])},definirUsuarioAtivo(o){const e=this.usuarios.find(a=>a.id===Number(o));e&&(this.usuarioAtivo=e)}};function v(o){const e=(Number(o)||0)/100;return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(e)}function h(o){return new Intl.NumberFormat("pt-BR").format(Number(o)||0)}function k(o,e=!1){if(!o)return"-";const a=new Date(o);if(isNaN(a.getTime()))return"-";const t=e?{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}:{day:"2-digit",month:"short"};return new Intl.DateTimeFormat("pt-BR",t).format(a)}function y(o){return"OS-"+String(o).padStart(4,"0")}function r(o){return String(o??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function P(o){if(!o)return"MC";const e=o.trim().split(/\s+/);return e.length===1?e[0].slice(0,2).toUpperCase():(e[0][0]+e[e.length-1][0]).toUpperCase()}function g(o){return`<span class="badge ${{Operando:"badge-success",Resolvida:"badge-success",Aberta:"badge-blue","Em Manutenção":"badge-warning","Em Análise":"badge-purple","Aguardando Peça":"badge-orange",Parada:"badge-danger",Alta:"badge-danger",Média:"badge-warning",Baixa:"badge-neutral"}[o]||"badge-neutral"}"><span class="badge-dot"></span>${r(o)}</span>`}function T(o){const e=[{id:"dashboard",label:"Painel Geral",icone:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>'},{id:"ordens",label:"Ordens de Serviço",icone:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>',badge:i.ordens.filter(t=>t.status!=="Resolvida").length},{id:"maquinas",label:"Equipamentos",icone:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'},{id:"preventivas",label:"Preventivas",icone:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'},{id:"pecas",label:"Estoque de Peças",icone:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>'},{id:"relatorios",label:"Relatórios",icone:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>'},{id:"equipe",label:"Equipe",icone:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'}],a=i.usuarioAtivo||{nome:"Operador",cargo:"Usuário"};return`
    <div class="app-layout">
      <!-- Barra Lateral (Sidebar) -->
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-logo">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </div>
          <div class="brand-text">
            <span class="brand-name">Maq<strong>Control</strong></span>
            <span class="brand-tag">Gestão Industrial</span>
          </div>
        </div>

        <nav class="sidebar-nav">
          <span class="nav-section-title">OPERAÇÃO</span>
          ${e.slice(0,4).map(t=>`
            <a href="#${t.id}" class="nav-link ${i.paginaAtual===t.id?"active":""}">
              <span class="nav-link-icon">${t.icone}</span>
              <span class="nav-link-text">${t.label}</span>
              ${t.badge?`<span class="nav-link-badge">${t.badge}</span>`:""}
            </a>
          `).join("")}

          <span class="nav-section-title">GESTÃO</span>
          ${e.slice(4).map(t=>`
            <a href="#${t.id}" class="nav-link ${i.paginaAtual===t.id?"active":""}">
              <span class="nav-link-icon">${t.icone}</span>
              <span class="nav-link-text">${t.label}</span>
            </a>
          `).join("")}
        </nav>

        <div class="sidebar-footer">
          <div class="user-profile-badge" data-action="modal-trocar-usuario">
            <div class="user-avatar">${P(a.nome)}</div>
            <div class="user-details">
              <span class="user-name">${r(a.nome)}</span>
              <span class="user-role">${r(a.cargo)}</span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>
      </aside>

      <!-- Conteúdo da Página -->
      <div class="main-wrapper">
        <header class="top-navbar">
          <div class="top-nav-left">
            <div class="breadcrumb">
              <span>MaqControl</span>
              <span class="breadcrumb-sep">/</span>
              <strong class="breadcrumb-current">${e.find(t=>t.id===i.paginaAtual)?.label||"Painel"}</strong>
            </div>
          </div>

          <div class="top-nav-right">
            <div class="db-status-pill">
              <span class="db-status-dot"></span>
              SQLite Conectado
            </div>
            <button class="btn btn-primary btn-sm" data-action="modal-nova-ordem">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
              Nova OS
            </button>
          </div>
        </header>

        <main class="main-content">
          ${o}
        </main>
      </div>
    </div>
  `}function M(){const o=i.relatorio?.kpis||{ordensAtivas:0,operando:0,totalMaquinas:0,tempoMedioMinutos:0,custoTotalCentavos:0},e=o.totalMaquinas>0?Math.round(o.operando/o.totalMaquinas*100):100,a=i.ordens.slice(0,5),t=i.maquinas.filter(s=>s.status!=="Operando");return`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Painel Geral de Manutenção</h1>
          <p class="page-subtitle">Acompanhamento operacional, horímetros e indicadores de confiabilidade fabril.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-nova-ordem">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Nova Ordem de Serviço
          </button>
        </div>
      </div>

      <!-- Indicadores Operacionais (KPIs) -->
      <div class="kpi-grid">
        <div class="kpi-card" data-action="navegar-ordens" style="cursor: pointer;">
          <div class="kpi-icon-wrap icon-blue">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>
          </div>
          <div class="kpi-content">
            <span class="kpi-label">Ordens de Serviço Abertas</span>
            <div class="kpi-value">${o.ordensAtivas}</div>
            <span class="kpi-hint">${o.ordensUrgentes||0} chamados de alta prioridade</span>
          </div>
        </div>

        <div class="kpi-card" data-action="navegar-maquinas" style="cursor: pointer;">
          <div class="kpi-icon-wrap icon-green">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </div>
          <div class="kpi-content">
            <span class="kpi-label">Disponibilidade Operacional</span>
            <div class="kpi-value">${e}%</div>
            <span class="kpi-hint">${o.operando} de ${o.totalMaquinas} máquinas em operação</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon-wrap icon-amber">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="kpi-content">
            <span class="kpi-label">MTTR (Tempo Médio de Reparo)</span>
            <div class="kpi-value">${o.tempoMedioMinutos} min</div>
            <span class="kpi-hint">${o.ordensResolvidas||0} ordens concluídas</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon-wrap icon-slate">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          </div>
          <div class="kpi-content">
            <span class="kpi-label">Custo Total em Manutenção</span>
            <div class="kpi-value">${v(o.custoTotalCentavos)}</div>
            <span class="kpi-hint">Serviços e sobressalentes aplicados</span>
          </div>
        </div>
      </div>

      <!-- Grade de Informações -->
      <div class="dashboard-grid">
        <!-- Ordens Recentes -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Ordens de Serviço Recentes</h2>
              <p class="card-subtitle">Últimos registros de manutenção cadastrados no SQLite.</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="navegar-ordens">Ver Todas</button>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Equipamento</th>
                  <th>Tipo</th>
                  <th>Prioridade</th>
                  <th>Status</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                ${a.length===0?`
                  <tr><td colspan="6" class="table-empty">Nenhuma ordem de serviço cadastrada.</td></tr>
                `:a.map(s=>`
                  <tr>
                    <td><strong>${y(s.id)}</strong></td>
                    <td>
                      <div class="table-cell-title">${r(s.maquina_nome)}</div>
                      <div class="table-cell-sub">${r(s.maquina_setor||"")}</div>
                    </td>
                    <td><span class="tipo-tag">${r(s.tipo)}</span></td>
                    <td>${g(s.prioridade)}</td>
                    <td>${g(s.status)}</td>
                    <td>
                      <button class="btn btn-secondary btn-xs" data-action="ver-ordem" data-id="${s.id}">
                        Detalhes
                      </button>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Equipamentos em Alerta -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Equipamentos em Alerta</h2>
              <p class="card-subtitle">Máquinas que demandam suporte imediato.</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="navegar-maquinas">Ver Parque</button>
          </div>

          <div class="attention-list">
            ${t.length===0?`
              <div class="empty-state-card">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <p>Todos os equipamentos fabris estão operando normalmente!</p>
              </div>
            `:t.map(s=>`
              <div class="attention-item">
                <div class="attention-info">
                  <div class="attention-title">${r(s.nome)} <span class="machine-tag">${r(s.codigo)}</span></div>
                  <div class="attention-meta">Setor: ${r(s.setor)} · Horímetro: ${h(s.horas)}h</div>
                </div>
                <div>
                  ${g(s.status)}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `}function R(){const o=i.termoBusca.toLowerCase(),e=i.ordens.filter(a=>{if(o){const t=y(a.id).toLowerCase().includes(o),s=(a.maquina_nome||"").toLowerCase().includes(o),n=(a.descricao||"").toLowerCase().includes(o),l=(a.maquina_setor||"").toLowerCase().includes(o);if(!t&&!s&&!n&&!l)return!1}if(i.filtroStatus!=="Todos"){if(i.filtroStatus==="Ativas"){if(a.status==="Resolvida")return!1}else if(a.status!==i.filtroStatus)return!1}return!(i.filtroPrioridade!=="Todas"&&a.prioridade!==i.filtroPrioridade)});return`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Ordens de Serviço (OS)</h1>
          <p class="page-subtitle">Gestão de chamados corretivos e preventivos da planta.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-nova-ordem">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Nova Ordem de Serviço
          </button>
        </div>
      </div>

      <!-- Filtros e Busca -->
      <div class="filter-bar">
        <div class="search-input-wrap">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input 
            type="text" 
            id="filtro-busca" 
            placeholder="Buscar por código da OS, equipamento, setor ou descrição..." 
            value="${r(i.termoBusca)}" 
          />
        </div>

        <div class="filter-select-group">
          <select id="filtro-status" class="form-select">
            <option value="Todos" ${i.filtroStatus==="Todos"?"selected":""}>Todos os Status</option>
            <option value="Ativas" ${i.filtroStatus==="Ativas"?"selected":""}>Apenas Ativas</option>
            <option value="Aberta" ${i.filtroStatus==="Aberta"?"selected":""}>Abertas</option>
            <option value="Em Manutenção" ${i.filtroStatus==="Em Manutenção"?"selected":""}>Em Manutenção</option>
            <option value="Em Análise" ${i.filtroStatus==="Em Análise"?"selected":""}>Em Análise</option>
            <option value="Aguardando Peça" ${i.filtroStatus==="Aguardando Peça"?"selected":""}>Aguardando Peça</option>
            <option value="Resolvida" ${i.filtroStatus==="Resolvida"?"selected":""}>Resolvidas</option>
          </select>

          <select id="filtro-prioridade" class="form-select">
            <option value="Todas" ${i.filtroPrioridade==="Todas"?"selected":""}>Todas as Prioridades</option>
            <option value="Alta" ${i.filtroPrioridade==="Alta"?"selected":""}>Alta Prioridade</option>
            <option value="Média" ${i.filtroPrioridade==="Média"?"selected":""}>Média Prioridade</option>
            <option value="Baixa" ${i.filtroPrioridade==="Baixa"?"selected":""}>Baixa Prioridade</option>
          </select>
        </div>
      </div>

      <!-- Tabela Principal -->
      <div class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Equipamento</th>
                <th>Descrição do Problema</th>
                <th>Tipo</th>
                <th>Prioridade</th>
                <th>Status</th>
                <th>Custo Total</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${e.length===0?`
                <tr><td colspan="8" class="table-empty">Nenhuma ordem encontrada para os filtros selecionados.</td></tr>
              `:e.map(a=>`
                <tr>
                  <td><strong>${y(a.id)}</strong></td>
                  <td>
                    <div class="table-cell-title">${r(a.maquina_nome)}</div>
                    <div class="table-cell-sub">${r(a.maquina_codigo)} · ${r(a.maquina_setor)}</div>
                  </td>
                  <td>
                    <div class="table-cell-desc" title="${r(a.descricao)}">${r(a.descricao)}</div>
                    <div class="table-cell-sub">Aberto em: ${k(a.data_abertura,!0)}</div>
                  </td>
                  <td><span class="tipo-tag">${r(a.tipo)}</span></td>
                  <td>${g(a.prioridade)}</td>
                  <td>${g(a.status)}</td>
                  <td>${v(a.custo_total_centavos)}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn-secondary btn-xs" data-action="ver-ordem" data-id="${a.id}">
                        Visualizar
                      </button>
                      ${a.status!=="Resolvida"?`
                        <button class="btn btn-primary btn-xs" data-action="atender-ordem" data-id="${a.id}">
                          Atender / Fechar
                        </button>
                      `:""}
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `}function N(){const o=i.termoBusca.toLowerCase(),e=i.maquinas.filter(a=>{if(o){const t=a.codigo.toLowerCase().includes(o),s=a.nome.toLowerCase().includes(o),n=a.setor.toLowerCase().includes(o);if(!t&&!s&&!n)return!1}return!0});return`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Equipamentos e Máquinas</h1>
          <p class="page-subtitle">Parque de máquinas, controle de horímetros e status operacional.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-nova-maquina">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Novo Equipamento
          </button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input 
            type="text" 
            id="filtro-busca" 
            placeholder="Buscar por código, nome da máquina ou setor..." 
            value="${r(i.termoBusca)}" 
          />
        </div>
      </div>

      <div class="cards-grid">
        ${e.length===0?`
          <div class="empty-state-full card">Nenhum equipamento encontrado.</div>
        `:e.map(a=>`
          <div class="machine-card card">
            <div class="machine-card-header">
              <div>
                <span class="machine-tag">${r(a.codigo)}</span>
                <h3 class="machine-name">${r(a.nome)}</h3>
                <span class="machine-sector">${r(a.setor)}</span>
              </div>
              <div>
                ${g(a.status)}
              </div>
            </div>

            <div class="machine-card-body">
              <div class="horimetro-box">
                <span class="horimetro-label">Horímetro Acumulado</span>
                <span class="horimetro-valor">${h(a.horas)} <small>horas</small></span>
              </div>
            </div>

            <div class="machine-card-actions">
              <button class="btn btn-secondary btn-sm" data-action="modal-atualizar-horas" data-id="${a.id}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                Atualizar Horas
              </button>
              <button class="btn btn-secondary btn-sm" data-action="modal-nova-ordem-maquina" data-id="${a.id}">
                Abrir OS
              </button>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `}function B(){const o=i.termoBusca.toLowerCase(),e=i.planos.filter(a=>{if(o){const t=(a.maquina_nome||"").toLowerCase().includes(o),s=(a.maquina_codigo||"").toLowerCase().includes(o),n=(a.tarefa||"").toLowerCase().includes(o);if(!t&&!s&&!n)return!1}return!0});return`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Planos de Manutenção Preventiva</h1>
          <p class="page-subtitle">Programação periódica de revisões preventivas baseada nas horas de operação.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-novo-plano">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Novo Plano Preventivo
          </button>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Equipamento</th>
                <th>Tarefa Programada</th>
                <th>Intervalo</th>
                <th>Horímetro Atual</th>
                <th>Próxima Revisão</th>
                <th>Situação da Revisão</th>
              </tr>
            </thead>
            <tbody>
              ${e.length===0?`
                <tr><td colspan="6" class="table-empty">Nenhum plano preventivo cadastrado.</td></tr>
              `:e.map(a=>{const t=a.restante??0,s=Math.min(100,Math.round((a.intervalo_horas-t)/a.intervalo_horas*100)),n=t===0;return`
                  <tr>
                    <td>
                      <div class="table-cell-title">${r(a.maquina_nome)}</div>
                      <div class="table-cell-sub">${r(a.maquina_codigo)} · ${r(a.maquina_setor)}</div>
                    </td>
                    <td><strong>${r(a.tarefa)}</strong></td>
                    <td>A cada ${h(a.intervalo_horas)}h</td>
                    <td>${h(a.maquina_horas)}h</td>
                    <td>
                      <div>Meta: <strong>${h(a.proxima_hora)}h</strong></div>
                      <div class="progress-bar-wrap">
                        <div class="progress-bar ${n?"bar-danger":"bar-primary"}" style="width: ${s}%"></div>
                      </div>
                      <small class="progress-subtext">${n?"Meta atingida":`Faltam ${h(t)}h`}</small>
                    </td>
                    <td>
                      ${a.ordem_ativa_id?`
                        <button class="btn btn-secondary btn-xs" data-action="ver-ordem" data-id="${a.ordem_ativa_id}">
                          ${y(a.ordem_ativa_id)} (Em Andamento)
                        </button>
                      `:n?`
                        <span class="badge badge-danger"><span class="badge-dot"></span>Revisão Vencida</span>
                      `:`
                        <span class="badge badge-success"><span class="badge-dot"></span>Em Dia</span>
                      `}
                    </td>
                  </tr>
                `}).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `}function L(){const o=i.termoBusca.toLowerCase(),e=i.pecas.filter(a=>{if(o){const t=a.codigo.toLowerCase().includes(o),s=a.nome.toLowerCase().includes(o);if(!t&&!s)return!1}return!0});return`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Almoxarifado e Peças de Reposição</h1>
          <p class="page-subtitle">Controle de insumos, saldo em estoque e alertas de estoque de segurança.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-nova-peca">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            Nova Peça
          </button>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição do Item</th>
                <th>Saldo Atual</th>
                <th>Estoque Mínimo</th>
                <th>Custo Unitário</th>
                <th>Situação do Insumo</th>
              </tr>
            </thead>
            <tbody>
              ${e.length===0?`
                <tr><td colspan="6" class="table-empty">Nenhuma peça cadastrada.</td></tr>
              `:e.map(a=>{const t=a.estoque<=a.estoque_minimo;return`
                  <tr>
                    <td><strong>${r(a.codigo)}</strong></td>
                    <td>
                      <div class="table-cell-title">${r(a.nome)}</div>
                    </td>
                    <td>
                      <span class="stock-value ${t?"stock-low":""}">${h(a.estoque)} un</span>
                    </td>
                    <td>${h(a.estoque_minimo)} un</td>
                    <td>${v(a.custo_centavos)}</td>
                    <td>
                      ${t?`
                        <span class="badge badge-danger"><span class="badge-dot"></span>Estoque Crítico</span>
                      `:`
                        <span class="badge badge-success"><span class="badge-dot"></span>Regular</span>
                      `}
                    </td>
                  </tr>
                `}).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `}function H(){const o=i.relatorio||{kpis:{},porMaquina:[]},e=o.kpis||{},a=o.porMaquina||[];return`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Relatórios e Indicadores Gerenciais</h1>
          <p class="page-subtitle">Desempenho histórico, tempo médio de reparo (MTTR) e custos consolidados.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" data-action="exportar-csv">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Exportar Relatório CSV
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-content">
            <span class="kpi-label">Ordens Concluídas</span>
            <div class="kpi-value">${e.ordensResolvidas||0}</div>
            <span class="kpi-hint">De um total de ${e.totalOrdens||0} chamados</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-content">
            <span class="kpi-label">MTTR (Tempo Médio de Reparo)</span>
            <div class="kpi-value">${e.tempoMedioMinutos||0} min</div>
            <span class="kpi-hint">Tempo médio até a solução</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-content">
            <span class="kpi-label">Investimento Total em Manutenção</span>
            <div class="kpi-value">${v(e.custoTotalCentavos)}</div>
            <span class="kpi-hint">Mão de obra e insumos somados</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Confiabilidade por Equipamento</h2>
            <p class="card-subtitle">Análise individual de quebras, ordens atendidas e custos por máquina.</p>
          </div>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Equipamento</th>
                <th>Setor</th>
                <th>Horímetro</th>
                <th>Falhas Corretivas</th>
                <th>OS Resolvidas</th>
                <th>Tempo Médio</th>
                <th>Custo Total</th>
              </tr>
            </thead>
            <tbody>
              ${a.length===0?`
                <tr><td colspan="8" class="table-empty">Nenhum dado disponível.</td></tr>
              `:a.map(t=>`
                <tr>
                  <td><strong>${r(t.codigo)}</strong></td>
                  <td>
                    <div class="table-cell-title">${r(t.nome)}</div>
                  </td>
                  <td>${r(t.setor)}</td>
                  <td>${h(t.horas)}h</td>
                  <td>
                    <span class="stock-value ${t.falhas>3?"stock-low":""}">${t.falhas} ocorrências</span>
                  </td>
                  <td>${t.resolvidas}</td>
                  <td>${t.tempoMedioMinutos?`${t.tempoMedioMinutos} min`:"-"}</td>
                  <td><strong>${v(t.custo)}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `}function z(){const o=i.termoBusca.toLowerCase(),e=i.usuarios.filter(a=>{if(o){const t=a.nome.toLowerCase().includes(o),s=a.email.toLowerCase().includes(o),n=a.cargo.toLowerCase().includes(o);if(!t&&!s&&!n)return!1}return!0});return`
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Equipe e Colaboradores</h1>
          <p class="page-subtitle">Operadores de linha, técnicos de manutenção e liderança industrial.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" data-action="modal-novo-usuario">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
            Novo Colaborador
          </button>
        </div>
      </div>

      <div class="team-grid">
        ${e.length===0?`
          <div class="empty-state-full card">Nenhum colaborador encontrado.</div>
        `:e.map(a=>`
          <div class="card team-card">
            <div class="team-card-avatar">${P(a.nome)}</div>
            <div class="team-card-content">
              <h3 class="team-card-name">${r(a.nome)}</h3>
              <span class="team-card-email">${r(a.email)}</span>
              <div class="team-card-role">
                <span class="role-badge role-${a.cargo.toLowerCase()}">${r(a.cargo)}</span>
                <span class="status-indicator ${a.ativo?"status-active":"status-inactive"}">
                  ${a.ativo?"Ativo":"Inativo"}
                </span>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `}const q=document.getElementById("modal-dialog");function x(){q&&q.open&&q.close()}function b(o,e){q.innerHTML=`
    <div class="modal-card">
      <div class="modal-header">
        <h2 class="modal-title" id="dialog-title">${o}</h2>
        <button class="modal-close-btn" data-action="fechar-modal" aria-label="Fechar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="modal-body">
        ${e}
      </div>
    </div>
  `,q.open||q.showModal()}function A(o=null){const e=i.usuarios.filter(s=>s.cargo==="Operador"&&s.ativo),t=`
    <form id="form-nova-ordem" class="form-grid">
      <div class="form-group">
        <label for="campo-maquina" class="form-label">Equipamento com Falha *</label>
        <select id="campo-maquina" name="maquina_id" class="form-select" required>
          <option value="">Selecione uma máquina...</option>
          ${i.maquinas.map(s=>`
            <option value="${s.id}" ${Number(o)===s.id?"selected":""}>
              ${r(s.codigo)} - ${r(s.nome)} (${r(s.setor)})
            </option>
          `).join("")}
        </select>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-tipo" class="form-label">Tipo de Intervenção</label>
          <select id="campo-tipo" name="tipo" class="form-select">
            <option value="Corretiva" selected>Corretiva (Avaria / Quebra)</option>
            <option value="Preventiva">Preventiva (Revisão Periódica)</option>
          </select>
        </div>

        <div class="form-group">
          <label for="campo-prioridade" class="form-label">Prioridade</label>
          <select id="campo-prioridade" name="prioridade" class="form-select">
            <option value="Alta">Alta (Parada ou Risco Crítico)</option>
            <option value="Média" selected>Média (Normal de Operação)</option>
            <option value="Baixa">Baixa (Pode Aguardar Janela)</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label for="campo-operador" class="form-label">Operador Solicitante</label>
        <select id="campo-operador" name="operador_id" class="form-select">
          <option value="">Selecione o operador solicitante...</option>
          ${e.map(s=>`
            <option value="${s.id}">${r(s.nome)}</option>
          `).join("")}
        </select>
      </div>

      <div class="form-group">
        <label class="form-checkbox-label">
          <input type="checkbox" name="maquina_parada" value="1">
          <span>O equipamento está totalmente parado por conta desta falha?</span>
        </label>
      </div>

      <div class="form-group">
        <label for="campo-descricao" class="form-label">Descrição Detalhada do Problema *</label>
        <textarea id="campo-descricao" name="descricao" class="form-textarea" rows="3" required placeholder="Relate ruídos anormais, superaquecimento, vazamentos ou mensagens no painel..."></textarea>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Abrir Chamado</button>
      </div>
    </form>
  `;b("Abrir Nova Ordem de Serviço",t)}async function I(o){try{const e=await m.buscarOrdem(o),a=`
      <div class="order-details-grid">
        <div class="detail-header-card">
          <div class="detail-header-top">
            <div>
              <span class="detail-os-code">${y(e.id)}</span>
              <h3 class="detail-machine-title">${r(e.maquina_nome)} (${r(e.maquina_codigo)})</h3>
              <span class="detail-sector">Setor: ${r(e.maquina_setor)}</span>
            </div>
            <div class="detail-badges">
              ${g(e.status)}
              ${g(e.prioridade)}
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4 class="detail-section-title">Descrição da Falha</h4>
          <p class="detail-text-box">${r(e.descricao)}</p>
          <div class="detail-meta-row">
            <span><strong>Aberto por:</strong> ${r(e.operador_nome||"Sistema / Preventiva")}</span>
            <span><strong>Data:</strong> ${k(e.data_abertura,!0)}</span>
          </div>
        </div>

        ${e.servico_realizado?`
          <div class="detail-section">
            <h4 class="detail-section-title">Laudo do Serviço Executado</h4>
            <p class="detail-text-box detail-service-box">${r(e.servico_realizado)}</p>
            <div class="detail-meta-row">
              <span><strong>Técnico Responsável:</strong> ${r(e.tecnico_nome||"Não informado")}</span>
              <span><strong>Concluído em:</strong> ${k(e.data_fechamento,!0)}</span>
            </div>
          </div>
        `:""}

        ${e.pecas&&e.pecas.length>0?`
          <div class="detail-section">
            <h4 class="detail-section-title">Sobressalentes Consumidos do Almoxarifado</h4>
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Peça</th>
                    <th>Quantidade</th>
                    <th>Valor Unitário</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${e.pecas.map(t=>`
                    <tr>
                      <td>${r(t.peca_codigo)}</td>
                      <td>${r(t.peca_nome)}</td>
                      <td>${t.quantidade} un</td>
                      <td>${v(t.custo_unitario_centavos)}</td>
                      <td><strong>${v(t.quantidade*t.custo_unitario_centavos)}</strong></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `:""}

        <div class="detail-summary-card">
          <div class="summary-line">
            <span>Mão de Obra Técnica:</span>
            <strong>${v(e.mao_obra_centavos)}</strong>
          </div>
          <div class="summary-line summary-total">
            <span>Custo Total Consolidado:</span>
            <strong>${v(e.custo_total_centavos)}</strong>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="fechar-modal">Fechar</button>
          ${e.status!=="Resolvida"?`
            <button type="button" class="btn btn-primary" data-action="atender-ordem" data-id="${e.id}">
              Atender / Concluir OS
            </button>
          `:""}
        </div>
      </div>
    `;b(`Detalhes da Ordem ${y(e.id)}`,a)}catch(e){alert("Erro ao carregar detalhes: "+e.message)}}async function D(o){try{const e=await m.buscarOrdem(o),a=i.pecas,t=i.usuarios.filter(c=>c.cargo==="Técnico"&&c.ativo),s=`
      <form id="form-atender-ordem" data-id="${e.id}" class="form-grid">
        <div class="detail-header-card" style="margin-bottom: 12px;">
          <strong>${y(e.id)} - ${r(e.maquina_nome)}</strong>
          <p style="font-size: 13px; color: #64748b; margin-top: 4px;">${r(e.descricao)}</p>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="campo-novo-status" class="form-label">Novo Status da OS *</label>
            <select id="campo-novo-status" name="status" class="form-select" required>
              <option value="Em Manutenção" ${e.status==="Em Manutenção"?"selected":""}>Em Manutenção (Trabalhando)</option>
              <option value="Em Análise" ${e.status==="Em Análise"?"selected":""}>Em Análise / Diagnóstico</option>
              <option value="Aguardando Peça" ${e.status==="Aguardando Peça"?"selected":""}>Aguardando Peça</option>
              <option value="Resolvida">Resolvida (Finalizar Chamado)</option>
            </select>
          </div>

          <div class="form-group">
            <label for="campo-tecnico" class="form-label">Técnico Responsável *</label>
            <select id="campo-tecnico" name="tecnico_id" class="form-select" required>
              ${t.map(c=>`
                <option value="${c.id}" ${c.id===(e.tecnico_id||i.usuarioAtivo?.id)?"selected":""}>
                  ${r(c.nome)}
                </option>
              `).join("")}
            </select>
          </div>
        </div>

        <div id="secao-encerramento" style="display: none; border-top: 1px solid #e2e8f0; padding-top: 14px; margin-top: 6px;">
          <h4 style="font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 12px;">Dados de Encerramento e Peças</h4>

          <div class="form-group">
            <label for="campo-servico" class="form-label">Laudo Técnico do Serviço Executado *</label>
            <textarea id="campo-servico" name="servico_realizado" class="form-textarea" rows="3" placeholder="Descreva os reparos, ajustes, lubrificação e testes realizados..."></textarea>
          </div>

          <div class="form-group">
            <label for="campo-mao-obra" class="form-label">Custo de Mão de Obra (em centavos de R$)</label>
            <input type="number" id="campo-mao-obra" name="mao_obra_centavos" class="form-input" value="0" min="0" placeholder="Ex: 8500 para R$ 85,00" />
            <small style="color: #64748b;">Exemplo: 5000 = R$ 50,00 | 12000 = R$ 120,00</small>
          </div>

          <div class="form-group">
            <label class="form-label">Peças Substituídas do Almoxarifado</label>
            <div id="lista-pecas-consumo"></div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-adicionar-peca-consumo" style="margin-top: 8px;">
              + Adicionar Peça do Estoque
            </button>
          </div>
        </div>

        <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Salvar Alterações</button>
        </div>
      </form>
    `;b(`Atender Ordem ${y(e.id)}`,s);const n=document.getElementById("campo-novo-status"),l=document.getElementById("secao-encerramento"),f=document.getElementById("campo-servico"),d=()=>{const c=n.value==="Resolvida";l.style.display=c?"block":"none",f.required=c};n.addEventListener("change",d),d();const w=document.getElementById("btn-adicionar-peca-consumo"),_=document.getElementById("lista-pecas-consumo");w.addEventListener("click",()=>{const c=document.createElement("div");c.className="peca-consumo-linha",c.innerHTML=`
        <select class="form-select peca-consumo-id" required style="flex: 2;">
          <option value="">Selecione uma peça...</option>
          ${a.map(C=>`
            <option value="${C.id}">${r(C.codigo)} - ${r(C.nome)} (Disponível: ${C.estoque} un)</option>
          `).join("")}
        </select>
        <input type="number" class="form-input peca-consumo-qtd" min="1" value="1" required style="width: 80px;" placeholder="Qtd" />
        <button type="button" class="btn-remover-linha btn btn-secondary btn-xs" style="color: #ef4444;">Remover</button>
      `,c.querySelector(".btn-remover-linha").addEventListener("click",()=>c.remove()),_.appendChild(c)})}catch(e){alert("Erro ao carregar ordem: "+e.message)}}function F(o){const e=i.maquinas.find(t=>t.id===Number(o));if(!e)return;const a=`
    <form id="form-atualizar-horas" data-id="${e.id}" class="form-grid">
      <div class="form-group">
        <label class="form-label">Equipamento Selecionado</label>
        <div style="font-weight: 600; color: #1e293b;">${r(e.codigo)} - ${r(e.nome)}</div>
        <div style="font-size: 13px; color: #64748b;">Setor: ${r(e.setor)}</div>
      </div>

      <div class="form-group">
        <label for="campo-horas-atuais" class="form-label">Horímetro Atual</label>
        <input type="text" id="campo-horas-atuais" class="form-input" value="${e.horas} horas" disabled />
      </div>

      <div class="form-group">
        <label for="campo-novas-horas" class="form-label">Nova Leitura de Horas *</label>
        <input type="number" id="campo-novas-horas" name="horas" class="form-input" min="${e.horas}" value="${e.horas+20}" required />
        <small style="color: #64748b;">A leitura deve ser maior ou igual ao horímetro anterior.</small>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Registrar Leitura</button>
      </div>
    </form>
  `;b("Atualizar Horímetro do Equipamento",a)}function V(){b("Cadastrar Novo Equipamento",`
    <form id="form-novo-equipamento" class="form-grid">
      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-cod-maq" class="form-label">Código do Ativo *</label>
          <input type="text" id="campo-cod-maq" name="codigo" class="form-input" placeholder="Ex: PH-004 ou CNC-003" required />
        </div>
        <div class="form-group">
          <label for="campo-setor-maq" class="form-label">Setor Fabril *</label>
          <input type="text" id="campo-setor-maq" name="setor" class="form-input" placeholder="Ex: Estampagem, Usinagem, Pintura" required />
        </div>
      </div>

      <div class="form-group">
        <label for="campo-nome-maq" class="form-label">Nome da Máquina *</label>
        <input type="text" id="campo-nome-maq" name="nome" class="form-input" placeholder="Ex: Prensa Hidráulica 04" required />
      </div>

      <div class="form-group">
        <label for="campo-horas-iniciais" class="form-label">Horímetro Inicial (horas)</label>
        <input type="number" id="campo-horas-iniciais" name="horas" class="form-input" value="0" min="0" />
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Cadastrar Equipamento</button>
      </div>
    </form>
  `)}function j(){const e=`
    <form id="form-novo-plano" class="form-grid">
      <div class="form-group">
        <label for="campo-plano-maq" class="form-label">Equipamento Vinculado *</label>
        <select id="campo-plano-maq" name="maquina_id" class="form-select" required>
          <option value="">Selecione o equipamento...</option>
          ${i.maquinas.map(a=>`
            <option value="${a.id}">${r(a.codigo)} - ${r(a.nome)}</option>
          `).join("")}
        </select>
      </div>

      <div class="form-group">
        <label for="campo-tarefa" class="form-label">Descrição da Tarefa Preventiva *</label>
        <input type="text" id="campo-tarefa" name="tarefa" class="form-input" placeholder="Ex: Troca de óleo lubrificante e reaperto de fixações" required />
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-intervalo" class="form-label">Intervalo de Revisão (horas) *</label>
          <input type="number" id="campo-intervalo" name="intervalo_horas" class="form-input" min="10" value="250" required />
        </div>
        <div class="form-group">
          <label for="campo-proxima-hora" class="form-label">Próxima Revisão na Hora (opcional)</label>
          <input type="number" id="campo-proxima-hora" name="proxima_hora" class="form-input" placeholder="Calculado automaticamente" />
        </div>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Salvar Plano Preventivo</button>
      </div>
    </form>
  `;b("Cadastrar Plano de Manutenção Preventiva",e)}function U(){b("Cadastrar Peça no Almoxarifado",`
    <form id="form-nova-peca" class="form-grid">
      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-cod-peca" class="form-label">Código da Peça *</label>
          <input type="text" id="campo-cod-peca" name="codigo" class="form-input" placeholder="Ex: RD-6205 ou VLV-02" required />
        </div>
        <div class="form-group">
          <label for="campo-nome-peca" class="form-label">Descrição / Nome do Insumo *</label>
          <input type="text" id="campo-nome-peca" name="nome" class="form-input" placeholder="Ex: Rolamento blindado 6205" required />
        </div>
      </div>

      <div class="form-row-3">
        <div class="form-group">
          <label for="campo-estoque-ini" class="form-label">Saldo Inicial</label>
          <input type="number" id="campo-estoque-ini" name="estoque" class="form-input" min="0" value="10" />
        </div>
        <div class="form-group">
          <label for="campo-estoque-min" class="form-label">Estoque Mínimo</label>
          <input type="number" id="campo-estoque-min" name="estoque_minimo" class="form-input" min="0" value="5" />
        </div>
        <div class="form-group">
          <label for="campo-custo-peca" class="form-label">Custo (centavos de R$)</label>
          <input type="number" id="campo-custo-peca" name="custo_centavos" class="form-input" min="0" value="3500" placeholder="3500 = R$ 35,00" />
        </div>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Cadastrar Peça</button>
      </div>
    </form>
  `)}function G(){b("Cadastrar Novo Colaborador",`
    <form id="form-novo-usuario" class="form-grid">
      <div class="form-group">
        <label for="campo-nome-usu" class="form-label">Nome Completo *</label>
        <input type="text" id="campo-nome-usu" name="nome" class="form-input" placeholder="Ex: Carlos Eduardo Silva" required />
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label for="campo-email-usu" class="form-label">E-mail Corporativo *</label>
          <input type="email" id="campo-email-usu" name="email" class="form-input" placeholder="usuario@metalmaq.com.br" required />
        </div>
        <div class="form-group">
          <label for="campo-cargo-usu" class="form-label">Cargo na Fábrica *</label>
          <select id="campo-cargo-usu" name="cargo" class="form-select" required>
            <option value="Operador">Operador de Produção</option>
            <option value="Técnico" selected>Técnico de Manutenção</option>
            <option value="Supervisor">Supervisor Industrial</option>
            <option value="Administrador">Administrador do Sistema</option>
          </select>
        </div>
      </div>

      <div id="form-error-msg" class="form-error-box" style="display: none;"></div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn-primary">Cadastrar Colaborador</button>
      </div>
    </form>
  `)}function J(){const e=`
    <div class="user-select-list">
      <p style="font-size: 14px; color: #64748b; margin-bottom: 12px;">
        Selecione o colaborador com o qual deseja navegar para simular perfis e permissões:
      </p>
      ${i.usuarios.map(a=>`
        <div class="user-select-item ${a.id===i.usuarioAtivo?.id?"active":""}" data-action="selecionar-perfil" data-id="${a.id}">
          <div class="user-avatar">${a.nome.slice(0,2).toUpperCase()}</div>
          <div style="flex: 1;">
            <div style="font-weight: 600; color: #1e293b;">${r(a.nome)}</div>
            <div style="font-size: 13px; color: #64748b;">${r(a.email)}</div>
          </div>
          <span class="role-badge role-${a.cargo.toLowerCase()}">${r(a.cargo)}</span>
        </div>
      `).join("")}
    </div>
  `;b("Alternar Usuário Ativo",e)}const E=document.getElementById("app");let S=null;function p(o){const e=document.getElementById("toast-notification");e&&(e.textContent=o,e.classList.add("visible"),clearTimeout(S),S=setTimeout(()=>{e.classList.remove("visible")},3200))}function $(){const o=location.hash.slice(1)||"dashboard";i.paginaAtual=o;const a={dashboard:M,ordens:R,maquinas:N,preventivas:B,pecas:L,relatorios:H,equipe:z}[o]||M;E.innerHTML=T(a())}function Q(){const o=i.relatorio?.porMaquina||[],e=["Código","Equipamento","Setor","Horímetro (h)","Falhas Corretivas","OS Resolvidas","Tempo Médio (min)","Custo Total (R$)"],a=o.map(d=>[d.codigo,d.nome,d.setor,d.horas,d.falhas,d.resolvidas,d.tempoMedioMinutos??"",(d.custo/100).toFixed(2)]),t=d=>`"${String(d??"").replace(/"/g,'""')}"`,s="\uFEFF"+[e.map(t).join(";"),...a.map(d=>d.map(t).join(";"))].join(`\r
`),n=new Blob([s],{type:"text/csv;charset=utf-8"}),l=URL.createObjectURL(n),f=document.createElement("a");f.href=l,f.download=`Relatorio-Manutencao-${new Date().toISOString().slice(0,10)}.csv`,f.click(),URL.revokeObjectURL(l),p("Relatório CSV exportado com sucesso!")}document.addEventListener("click",async o=>{const e=o.target.closest("[data-action]");if(!e)return;const{action:a,id:t}=e.dataset,n={"fechar-modal":x,"modal-nova-ordem":()=>A(),"modal-nova-ordem-maquina":()=>A(t),"ver-ordem":()=>I(t),"atender-ordem":()=>{x(),D(t)},"modal-atualizar-horas":()=>F(t),"modal-nova-maquina":V,"modal-novo-plano":j,"modal-nova-peca":U,"modal-novo-usuario":G,"modal-trocar-usuario":J,"navegar-ordens":()=>{location.hash="ordens"},"navegar-maquinas":()=>{location.hash="maquinas"},"exportar-csv":Q,"selecionar-perfil":()=>{i.definirUsuarioAtivo(t),x(),$(),p(`Perfil ativo: ${i.usuarioAtivo.nome}`)}}[a];n&&await n()});window.addEventListener("hashchange",()=>{i.termoBusca="",x(),$(),window.scrollTo(0,0)});document.addEventListener("input",o=>{if(o.target.id==="filtro-busca"){i.termoBusca=o.target.value;const e=o.target.selectionStart;$();const a=document.getElementById("filtro-busca");a&&(a.focus(),a.setSelectionRange(e,e))}});document.addEventListener("change",o=>{o.target.id==="filtro-status"?(i.filtroStatus=o.target.value,$()):o.target.id==="filtro-prioridade"&&(i.filtroPrioridade=o.target.value,$())});document.addEventListener("submit",async o=>{o.preventDefault();const e=o.target,a=e.querySelector("#form-error-msg");a&&(a.style.display="none",a.textContent="");try{const t=new FormData(e);if(e.id==="form-nova-ordem")await m.abrirOrdem({maquina_id:t.get("maquina_id"),tipo:t.get("tipo"),prioridade:t.get("prioridade"),operador_id:t.get("operador_id")||i.usuarioAtivo?.id||null,maquina_parada:t.get("maquina_parada")==="1",descricao:t.get("descricao")}),p("Ordem de serviço aberta com sucesso!");else if(e.id==="form-atender-ordem"){const s=e.dataset.id,n=e.querySelectorAll(".peca-consumo-linha"),l=[];for(const f of n){const d=f.querySelector(".peca-consumo-id").value,w=f.querySelector(".peca-consumo-qtd").value;d&&w&&l.push({peca_id:Number(d),quantidade:Number(w)})}await m.atualizarStatusOrdem(s,{status:t.get("status"),tecnico_id:t.get("tecnico_id")||i.usuarioAtivo?.id,servico_realizado:t.get("servico_realizado"),mao_obra_centavos:Number(t.get("mao_obra_centavos"))||0,pecas:l}),p("Ordem de serviço atualizada com sucesso!")}else if(e.id==="form-atualizar-horas"){const s=e.dataset.id,n=await m.atualizarHoras(s,t.get("horas")),l=n.preventivasGeradas>0?` (${n.preventivasGeradas} preventivas automáticas abertas)`:"";p(`Horímetro atualizado!${l}`)}else e.id==="form-novo-equipamento"?(await m.cadastrarMaquina({codigo:t.get("codigo"),nome:t.get("nome"),setor:t.get("setor"),horas:Number(t.get("horas"))||0}),p("Equipamento cadastrado com sucesso!")):e.id==="form-novo-plano"?(await m.cadastrarPlano({maquina_id:t.get("maquina_id"),tarefa:t.get("tarefa"),intervalo_horas:t.get("intervalo_horas"),proxima_hora:t.get("proxima_hora")||void 0}),p("Plano preventivo cadastrado com sucesso!")):e.id==="form-nova-peca"?(await m.cadastrarPeca({codigo:t.get("codigo"),nome:t.get("nome"),estoque:Number(t.get("estoque"))||0,estoque_minimo:Number(t.get("estoque_minimo"))||0,custo_centavos:Number(t.get("custo_centavos"))||0}),p("Peça cadastrada no almoxarifado!")):e.id==="form-novo-usuario"&&(await m.cadastrarUsuario({nome:t.get("nome"),email:t.get("email"),cargo:t.get("cargo")}),p("Colaborador cadastrado com sucesso!"));await i.sincronizar(),x(),$()}catch(t){a?(a.textContent=t.message,a.style.display="block"):alert("Aviso: "+t.message)}});async function K(){try{await i.sincronizar(),$()}catch{E.innerHTML=`
      <div class="loading-screen" style="color: #dc2626;">
        <p><strong>Erro de conexão com o banco SQLite.</strong></p>
        <p style="font-size: 13px; color: #64748b;">Inicie o backend com <code>npm run server</code> em http://localhost:3001</p>
        <button class="btn btn-primary" onclick="location.reload()">Tentar Novamente</button>
      </div>
    `}}K();
