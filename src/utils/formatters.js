/**
 * Utilitários de Formatação de Dados (PT-BR)
 */

export function formatarMoeda(centavos) {
  const valor = (Number(centavos) || 0) / 100;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
}

export function formatarNumero(numero) {
  return new Intl.NumberFormat('pt-BR').format(Number(numero) || 0);
}

export function formatarData(dataIso, completa = false) {
  if (!dataIso) return '-';
  const data = new Date(dataIso);
  if (isNaN(data.getTime())) return '-';

  const opcoes = completa
    ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: 'short' };

  return new Intl.DateTimeFormat('pt-BR', opcoes).format(data);
}

export function formatarCodigoOS(id) {
  return 'OS-' + String(id).padStart(4, '0');
}

export function escapar(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function obterIniciais(nome) {
  if (!nome) return 'MC';
  const palavras = nome.trim().split(/\s+/);
  if (palavras.length === 1) return palavras[0].slice(0, 2).toUpperCase();
  return (palavras[0][0] + palavras[palavras.length - 1][0]).toUpperCase();
}

export function renderizarBadgeStatus(status) {
  const classes = {
    'Operando': 'badge-success',
    'Resolvida': 'badge-success',
    'Aberta': 'badge-blue',
    'Em Manutenção': 'badge-warning',
    'Em Análise': 'badge-purple',
    'Aguardando Peça': 'badge-orange',
    'Parada': 'badge-danger',
    'Alta': 'badge-danger',
    'Média': 'badge-warning',
    'Baixa': 'badge-neutral'
  };

  const classe = classes[status] || 'badge-neutral';
  return `<span class="badge ${classe}"><span class="badge-dot"></span>${escapar(status)}</span>`;
}
