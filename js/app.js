import { STORAGE_KEYS, CATALOGO, ATIVOS_CAMPOS, DADOS_INICIAIS_DEMO } from './data.js';
import { simularExtracaoIA, processarArquivosDemo } from './scanner.js';

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}

// Estado da aplicação
let romaneios = [];
let filtroAtual = 'TODOS';
let usuarioAtual = null;
let ocorrenciasTemp = [];
let detalheAbertoId = null;

// --- Persistência local ---
function carregarRomaneios() {
  const salvo = localStorage.getItem(STORAGE_KEYS.ROMANEIOS);
  if (salvo) {
    try {
      romaneios = JSON.parse(salvo);
      return;
    } catch {}
  }
  romaneios = structuredClone(DADOS_INICIAIS_DEMO);
  salvarRomaneios();
}

function salvarRomaneios() {
  romaneios.sort((a, b) => (b.atualizadoEmTs || 0) - (a.atualizadoEmTs || 0));
  localStorage.setItem(STORAGE_KEYS.ROMANEIOS, JSON.stringify(romaneios));
  renderizar();
  if (detalheAbertoId) renderizarModalDetalhes(detalheAbertoId);
}

// --- Utilitários ---
function formatarIntervalo(ini, fim) {
  if (ini && fim) return `${ini} - ${fim}`;
  if (ini) return `${ini} - --:--`;
  if (fim) return `--:-- - ${fim}`;
  return '';
}

function gerarBadge(status) {
  if (status === 'RECEBIDO_CD') {
    return '<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 whitespace-nowrap">Recebido no CD</span>';
  }
  if (status === 'CHEGOU_CD') {
    return '<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 whitespace-nowrap">No Pátio (Aguardando)</span>';
  }
  return '<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-800 whitespace-nowrap">Em Rota</span>';
}

function fecharModal(id) {
  document.getElementById(id).classList.add('hidden');
  if (id === 'modalDetalhes') detalheAbertoId = null;
}

// --- Autenticação Demo ---
function liberarAplicacao(nomeUsuario) {
  usuarioAtual = nomeUsuario;
  localStorage.setItem(STORAGE_KEYS.SESSION, nomeUsuario);
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('senhaScreen').classList.add('hidden');
  document.getElementById('appScreen').classList.remove('hidden');
  document.getElementById('userBadge').textContent = `Usuário: ${nomeUsuario}`;
  carregarRomaneios();
  renderizar();
}

function abrirTelaSenha() {
  document.getElementById('formAlterarSenha').reset();
  document.getElementById('senhaError').classList.add('hidden');
  document.getElementById('senhaUsuarioBadge').textContent = `Usuário: ${usuarioAtual}`;
  document.getElementById('appScreen').classList.add('hidden');
  document.getElementById('senhaScreen').classList.remove('hidden');
}

function voltarDaTelaSenha() {
  document.getElementById('senhaScreen').classList.add('hidden');
  document.getElementById('appScreen').classList.remove('hidden');
}

function sair() {
  usuarioAtual = null;
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  document.getElementById('appScreen').classList.add('hidden');
  document.getElementById('senhaScreen').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
}

function restaurarDadosDemo() {
  if (!confirm('Restaurar os romaneios fictícios originais da demonstração?')) return;
  romaneios = structuredClone(DADOS_INICIAIS_DEMO);
  salvarRomaneios();
}

// --- Renderização principal ---
function renderizar() {
  const termo = document.getElementById('searchInput').value.toLowerCase().trim();
  document.getElementById('cntEmRota').textContent = romaneios.filter(r => r.status === 'EM_ROTA').length;
  document.getElementById('cntChegou').textContent = romaneios.filter(r => r.status === 'CHEGOU_CD').length;
  document.getElementById('cntRecebido').textContent = romaneios.filter(r => r.status === 'RECEBIDO_CD').length;
  document.getElementById('cntTotal').textContent = romaneios.length;

  const filtrados = romaneios.filter(r => {
    if (filtroAtual !== 'TODOS' && r.status !== filtroAtual) return false;
    if (!termo) return true;
    const txt = `${r.romaneio} ${r.viagem || ''} ${r.placaPrevista || ''} ${r.placaReal || ''} ${r.motoristaPrevisto || ''} ${r.motoristaReal || ''} ${r.dataSaida || ''}`.toLowerCase();
    return txt.includes(termo);
  });

  const container = document.getElementById('romaneiosList');
  if (filtrados.length === 0) {
    container.innerHTML = `<div class="col-span-full text-center py-12 bg-white rounded-xl border text-slate-400">Nenhum romaneio encontrado.</div>`;
    return;
  }

  container.innerHTML = filtrados.map(r => {
    const placaExibida = r.placaReal || r.placaPrevista || '-';
    return `
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between gap-3">
        <div class="flex items-center justify-between gap-2">
          <span class="text-lg font-bold text-slate-900">#${r.romaneio}</span>
          ${gerarBadge(r.status)}
        </div>

        <p class="text-xs font-medium text-slate-600 truncate" title="${r.viagem || ''}">${r.viagem || '-'}</p>

        <div class="grid grid-cols-2 gap-2 text-xs bg-slate-50 px-3 py-2.5 rounded-lg">
          <div>
            <span class="text-slate-500 block">Placa</span>
            <strong class="text-sm text-slate-900 uppercase">${placaExibida}</strong>
          </div>
          <div>
            <span class="text-slate-500 block">Data de Saída</span>
            <strong class="text-sm text-slate-900">${r.dataSaida || '-'}</strong>
          </div>
        </div>

        <div class="flex flex-wrap gap-2 pt-2 border-t">
          <button data-action="detalhes" data-id="${r.id}" class="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition">
            Detalhes
          </button>
          ${r.status === 'EM_ROTA' ? `
            <button data-action="chegada" data-id="${r.id}" class="flex-1 py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg transition">
              Chegou
            </button>` : ''}
          <button data-action="receber" data-id="${r.id}" class="flex-1 py-1.5 px-3 ${r.status === 'RECEBIDO_CD' ? 'bg-slate-200 hover:bg-slate-300 text-slate-800' : 'bg-emerald-600 hover:bg-emerald-500 text-white'} text-xs font-semibold rounded-lg transition">
            ${r.status === 'RECEBIDO_CD' ? 'Editar Conferência' : 'Receber CD'}
          </button>
        </div>
      </div>`;
  }).join('');
}

// --- Modal Detalhes ---
function abrirModalDetalhes(id) {
  detalheAbertoId = id;
  renderizarModalDetalhes(id);
  document.getElementById('modalDetalhes').classList.remove('hidden');
}

function renderizarModalDetalhes(id) {
  const r = romaneios.find(x => x.id === id);
  if (!r) {
    fecharModal('modalDetalhes');
    return;
  }

  document.getElementById('dTituloRom').textContent = `#${r.romaneio}`;
  document.getElementById('dBadgeStatus').innerHTML = gerarBadge(r.status);

  const ativosResumo = ATIVOS_CAMPOS
    .filter(a => Number(r.enviados?.[a.key] || 0) > 0 || Number(r.retornados?.[a.key] || 0) > 0)
    .map(a => {
      const env = Number(r.enviados?.[a.key] || 0);
      const ret = r.status === 'RECEBIDO_CD' ? Number(r.retornados?.[a.key] || 0) : null;
      const dif = ret !== null ? ret - env : null;
      const cor = dif !== null && dif < 0
        ? 'bg-red-50 border-red-200 text-red-700 font-bold'
        : dif !== null && dif > 0
        ? 'bg-sky-50 border-sky-200 text-sky-700 font-semibold'
        : 'bg-slate-100 border-slate-200 text-slate-700 font-medium';
      const difTxt = dif !== null && dif !== 0 ? ` (${dif > 0 ? '+' : ''}${dif})` : '';
      return `<span class="inline-block border px-2.5 py-1 rounded-lg text-xs ${cor}">${a.label}: ${env}${ret !== null ? ` &rarr; ${ret}${difTxt}` : ''}</span>`;
    }).join(' ');

  const car = r.carregamento || {};
  const carHorario = car.horario || formatarIntervalo(car.inicio, car.fim);
  const temCar = car.conferente || car.auxiliares || carHorario;

  const rec = r.recebimentoEquipe || {};
  const recHorario = rec.horario || formatarIntervalo(rec.inicio, rec.fim);
  const temRec = rec.conferente || rec.auxiliares || recHorario;

  const ocorrenciasHtml = (Array.isArray(r.ocorrencias) && r.ocorrencias.length > 0)
    ? `<div class="space-y-1.5">
        ${r.ocorrencias.map(o => `
          <div class="bg-red-50/60 border border-red-100 px-3 py-2 rounded-lg text-xs text-slate-800">
            <strong class="${o.tipo === 'Avaria' ? 'text-red-700' : 'text-amber-700'}">[${o.tipo}]</strong>
            ${o.sigla} (${o.codigo}) &mdash; ${o.descricao || ''} &bull; <strong>${o.quantidade} ${o.unidade}</strong>
          </div>`).join('')}
      </div>`
    : '';

  document.getElementById('dCorpo').innerHTML = `
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
      <div class="col-span-2 sm:col-span-3">
        <span class="text-slate-500 block">Rota / Destino</span>
        <strong class="text-sm text-slate-900">${r.viagem || '-'}</strong>
      </div>
      <div>
        <span class="text-slate-500 block">Data de Saída</span>
        <strong class="text-slate-900">${r.dataSaida || '-'}</strong>
      </div>
      <div>
        <span class="text-slate-500 block">Tipo de Frota</span>
        <strong class="text-slate-900">${r.tipoFrota || '-'}</strong>
      </div>
      <div>
        <span class="text-slate-500 block">Total de Volumes</span>
        <strong class="text-slate-900">${r.totalCaixas || 0}</strong>
      </div>
      <div>
        <span class="text-slate-500 block">Placa ${r.placaReal ? '(Real)' : '(Prevista)'}</span>
        <strong class="text-slate-900 uppercase">${r.placaReal || r.placaPrevista || '-'}</strong>
      </div>
      <div class="col-span-2">
        <span class="text-slate-500 block">Motorista ${r.motoristaReal ? '(Real)' : '(Previsto)'}</span>
        <strong class="text-slate-900">${r.motoristaReal || r.motoristaPrevisto || '-'}</strong>
      </div>
    </div>

    ${(r.chegadaEmpresaEm || r.recebidoEm) ? `
      <div class="space-y-2 text-xs">
        ${r.chegadaEmpresaEm ? `
          <div class="bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-2.5 rounded-xl">
            <strong>Chegada no Pátio:</strong> ${r.chegadaEmpresaEm}
          </div>` : ''}
        ${r.recebidoEm ? `
          <div class="bg-emerald-50 border border-emerald-200 text-emerald-900 px-3.5 py-2.5 rounded-xl">
            <strong>Recebido no CD:</strong> ${r.recebidoEm} &bull; <strong>Doca:</strong> ${r.doca || '-'} &bull; <strong>Por:</strong> ${r.recebidoPor || '-'}
          </div>` : ''}
      </div>` : ''}

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
      <div class="bg-sky-50/70 border border-sky-100 p-3.5 rounded-xl space-y-1">
        <p class="font-bold text-sky-900 uppercase text-[11px]">Carregamento (Expedição)</p>
        ${temCar ? `
          <p><span class="text-slate-500">Conferente:</span> <strong>${car.conferente || '-'}</strong></p>
          <p><span class="text-slate-500">Auxiliares:</span> <strong>${car.auxiliares || '-'}</strong></p>
          <p><span class="text-slate-500">Horário:</span> <strong>${carHorario || '-'}</strong></p>
        ` : '<p class="text-slate-400">Não informado</p>'}
      </div>
      <div class="bg-emerald-50/70 border border-emerald-100 p-3.5 rounded-xl space-y-1">
        <p class="font-bold text-emerald-900 uppercase text-[11px]">Recebimento / Conferência (CD)</p>
        ${temRec ? `
          <p><span class="text-slate-500">Conferente:</span> <strong>${rec.conferente || '-'}</strong></p>
          <p><span class="text-slate-500">Auxiliares:</span> <strong>${rec.auxiliares || '-'}</strong></p>
          <p><span class="text-slate-500">Horário:</span> <strong>${recHorario || '-'}</strong></p>
        ` : '<p class="text-slate-400">Não informado</p>'}
      </div>
    </div>

    <div>
      <p class="text-[11px] font-bold text-slate-500 uppercase mb-2">Ativos Retornáveis</p>
      <div class="flex flex-wrap gap-2">${ativosResumo || '<span class="text-xs text-slate-400">Sem ativos retornáveis registrados</span>'}</div>
    </div>

    ${(r.teveAvaria || r.teveDevolucao || ocorrenciasHtml) ? `
      <div class="space-y-2">
        <div class="flex items-center gap-3">
          <p class="text-[11px] font-bold text-slate-500 uppercase">Ocorrências</p>
          ${r.teveAvaria ? '<span class="px-2 py-0.5 rounded bg-red-100 text-red-700 text-[11px] font-bold">Com Avaria</span>' : ''}
          ${r.teveDevolucao ? '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">Com Devolução</span>' : ''}
        </div>
        ${ocorrenciasHtml}
      </div>` : ''}

    ${r.observacoes ? `
      <div>
        <p class="text-[11px] font-bold text-slate-500 uppercase mb-1">Observações</p>
        <p class="text-xs text-slate-700 bg-slate-50 border border-slate-200 p-3 rounded-xl italic">${r.observacoes}</p>
      </div>` : ''}
  `;

  document.getElementById('dRodape').innerHTML = `
    <button data-action="editar" data-id="${r.id}" class="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg transition">
      Editar Saída / Carregamento
    </button>
    <div class="flex items-center gap-2 ml-auto">
      <button data-action="receber" data-id="${r.id}" class="px-4 py-2 ${r.status === 'RECEBIDO_CD' ? 'bg-slate-200 hover:bg-slate-300 text-slate-800' : 'bg-emerald-600 hover:bg-emerald-500 text-white'} text-xs font-semibold rounded-lg transition">
        ${r.status === 'RECEBIDO_CD' ? 'Editar Conferência' : 'Receber CD'}
      </button>
      <button data-close="modalDetalhes" class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition">
        Fechar
      </button>
    </div>
  `;
}

// --- Modal Novo / Editar ---
function abrirModalNovo() {
  document.getElementById('formNovo').reset();
  document.getElementById('nEditId').value = '';
  document.getElementById('nRomaneio').readOnly = false;
  document.getElementById('nRomaneio').classList.remove('bg-slate-100');
  document.getElementById('modalNovoTitulo').textContent = 'Cadastrar Romaneio (Expedição)';
  document.getElementById('statusLeituraIA').textContent = 'Envie qualquer foto/PDF para testar a compressão + extração simulada, ou clique em "Simular Leitura".';
  document.getElementById('modalNovo').classList.remove('hidden');
}

function abrirModalEditar(id) {
  const r = romaneios.find(x => x.id === id);
  if (!r) return;
  document.getElementById('formNovo').reset();
  document.getElementById('nEditId').value = id;
  document.getElementById('nRomaneio').value = r.romaneio || '';
  document.getElementById('nRomaneio').readOnly = true;
  document.getElementById('nRomaneio').classList.add('bg-slate-100');
  document.getElementById('modalNovoTitulo').textContent = `Editar Saída / Carregamento — #${r.romaneio}`;
  document.getElementById('statusLeituraIA').textContent = 'Envie qualquer foto/PDF ou clique em "Simular Leitura" para preencher os campos.';
  document.getElementById('nDataSaida').value = r.dataSaida || '';
  document.getElementById('nTipoFrota').value = r.tipoFrota || 'Frota Própria';
  document.getElementById('nViagem').value = r.viagem || '';
  document.getElementById('nTotalCaixas').value = Number(r.totalCaixas || 0);
  document.getElementById('nPlaca').value = r.placaPrevista || '';
  document.getElementById('nMotorista').value = r.motoristaPrevisto || '';
  document.getElementById('nPal').value = Number(r.enviados?.paletes || 0);
  document.getElementById('nCha').value = Number(r.enviados?.chapatex || 0);
  document.getElementById('nCxs').value = Number(r.enviados?.cxsPlasticas || 0);
  document.getElementById('nEng').value = Number(r.enviados?.engradados || 0);
  document.getElementById('nCan').value = Number(r.enviados?.cantoneiras || 0);
  document.getElementById('nBar').value = Number(r.enviados?.barris || 0);
  document.getElementById('nCarConferente').value = r.carregamento?.conferente || '';
  document.getElementById('nCarAuxiliares').value = r.carregamento?.auxiliares || '';
  document.getElementById('nCarInicio').value = r.carregamento?.inicio || '';
  document.getElementById('nCarFim').value = r.carregamento?.fim || '';
  document.getElementById('modalNovo').classList.remove('hidden');
}

function aplicarDadosNoFormulario(dados) {
  if (dados.romaneio && !document.getElementById('nRomaneio').readOnly) {
    document.getElementById('nRomaneio').value = String(dados.romaneio).trim();
  }
  if (dados.dataSaida) document.getElementById('nDataSaida').value = dados.dataSaida;
  if (dados.tipoFrota) document.getElementById('nTipoFrota').value = dados.tipoFrota;
  if (dados.viagem) document.getElementById('nViagem').value = dados.viagem;
  if (dados.totalCaixas !== undefined) document.getElementById('nTotalCaixas').value = Number(dados.totalCaixas || 0);
  if (dados.placaPrevista) document.getElementById('nPlaca').value = String(dados.placaPrevista).toUpperCase();
  if (dados.motoristaPrevisto) document.getElementById('nMotorista').value = dados.motoristaPrevisto;

  document.getElementById('nPal').value = Number(dados.enviados?.paletes || 0);
  document.getElementById('nCha').value = Number(dados.enviados?.chapatex || 0);
  document.getElementById('nCxs').value = Number(dados.enviados?.cxsPlasticas || 0);
  document.getElementById('nEng').value = Number(dados.enviados?.engradados || 0);
  document.getElementById('nCan').value = Number(dados.enviados?.cantoneiras || 0);
  document.getElementById('nBar').value = Number(dados.enviados?.barris || 0);

  if (dados.carregamento?.conferente) document.getElementById('nCarConferente').value = dados.carregamento.conferente;
  if (dados.carregamento?.auxiliares) document.getElementById('nCarAuxiliares').value = dados.carregamento.auxiliares;
  if (dados.carregamento?.inicio) document.getElementById('nCarInicio').value = dados.carregamento.inicio;
  if (dados.carregamento?.fim) document.getElementById('nCarFim').value = dados.carregamento.fim;
}

// --- Modal Recebimento CD ---
function marcarChegada(id) {
  const idx = romaneios.findIndex(x => x.id === id);
  if (idx < 0) return;
  romaneios[idx] = {
    ...romaneios[idx],
    status: 'CHEGOU_CD',
    chegadaEmpresaEm: new Date().toLocaleString('pt-BR'),
    atualizadoEmTs: Date.now()
  };
  salvarRomaneios();
}

function atualizarDif(inp) {
  const env = Number(inp.dataset.env || 0);
  const ret = Number(inp.value || 0);
  const dif = ret - env;
  const el = document.getElementById(`dif_${inp.dataset.key}`);
  el.textContent = dif > 0 ? `+${dif}` : `${dif}`;
  el.className = `px-3 py-2 text-center font-bold ${dif < 0 ? 'text-red-600' : dif > 0 ? 'text-sky-600' : 'text-emerald-600'}`;
}

function toggleOcorrencias() {
  const show = document.getElementById('rTeveAvaria').checked || document.getElementById('rTeveDevolucao').checked;
  document.getElementById('secOcorrencias').classList.toggle('hidden', !show);
}

function renderOcorrencias() {
  const el = document.getElementById('listaOcorrencias');
  if (ocorrenciasTemp.length === 0) {
    el.innerHTML = '<p class="text-xs text-slate-400">Nenhum item adicionado.</p>';
    return;
  }
  el.innerHTML = ocorrenciasTemp.map((o, i) => `
    <div class="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border text-xs">
      <span><strong>[${o.tipo}]</strong> ${o.sigla} (${o.codigo}) &mdash; <strong>${o.quantidade} ${o.unidade}</strong></span>
      <button type="button" data-remove-oc="${i}" class="text-red-600 font-bold ml-2">Remover</button>
    </div>`).join('');
}

function abrirModalReceber(id) {
  const r = romaneios.find(x => x.id === id);
  if (!r) return;
  document.getElementById('rId').value = id;
  document.getElementById('rTituloRom').textContent = r.romaneio;
  document.getElementById('rSubtitulo').textContent = `${r.viagem || ''} • ${r.tipoFrota || ''}`;
  document.getElementById('rPlacaReal').value = r.placaReal || r.placaPrevista || '';
  document.getElementById('rMotoristaReal').value = r.motoristaReal || r.motoristaPrevisto || '';
  document.getElementById('rDoca').value = r.doca || '';
  document.getElementById('rRecConferente').value = r.recebimentoEquipe?.conferente || '';
  document.getElementById('rRecAuxiliares').value = r.recebimentoEquipe?.auxiliares || '';
  document.getElementById('rRecInicio').value = r.recebimentoEquipe?.inicio || '';
  document.getElementById('rRecFim').value = r.recebimentoEquipe?.fim || '';
  document.getElementById('rObs').value = r.observacoes || '';
  document.getElementById('rTeveAvaria').checked = !!r.teveAvaria;
  document.getElementById('rTeveDevolucao').checked = !!r.teveDevolucao;
  ocorrenciasTemp = Array.isArray(r.ocorrencias) ? [...r.ocorrencias] : [];
  toggleOcorrencias();
  renderOcorrencias();

  const tbody = document.getElementById('tabelaAtivos');
  tbody.innerHTML = ATIVOS_CAMPOS.map(a => {
    const env = Number(r.enviados?.[a.key] || 0);
    const ret = r.retornados?.[a.key] !== undefined ? Number(r.retornados[a.key]) : env;
    return `
      <tr>
        <td class="px-4 py-2 font-medium text-slate-700">${a.label}</td>
        <td class="px-3 py-2 text-center font-semibold text-slate-600">${env}</td>
        <td class="px-3 py-2 text-center">
          <input type="number" min="0" value="${ret}" data-env="${env}" data-key="${a.key}"
            class="ativo-ret w-20 px-2 py-1 border rounded text-center font-semibold" />
        </td>
        <td class="px-3 py-2 text-center font-bold" id="dif_${a.key}">0</td>
      </tr>`;
  }).join('');

  document.querySelectorAll('.ativo-ret').forEach(atualizarDif);
  document.getElementById('btnReverter').classList.toggle('hidden', r.status !== 'RECEBIDO_CD');
  document.getElementById('modalReceber').classList.remove('hidden');
}

function reverterRecebimento() {
  const id = document.getElementById('rId').value;
  const idx = romaneios.findIndex(x => x.id === id);
  if (idx < 0) return;
  const r = romaneios[idx];
  if (!confirm(`Deseja desfazer o recebimento do romaneio #${r.romaneio}?`)) return;

  romaneios[idx] = {
    ...r,
    status: r.chegadaEmpresaEm ? 'CHEGOU_CD' : 'EM_ROTA',
    placaReal: '',
    motoristaReal: '',
    doca: '',
    recebidoPor: '',
    recebidoEm: '',
    recebimentoEquipe: {},
    retornados: {},
    teveAvaria: false,
    teveDevolucao: false,
    ocorrencias: [],
    observacoes: '',
    atualizadoEmTs: Date.now()
  };
  salvarRomaneios();
  fecharModal('modalReceber');
}

// --- Inicialização e Registro de Eventos ---
function inicializarEventos() {
  // Popula catálogo de produtos
  const ocProdEl = document.getElementById('ocProduto');
  CATALOGO.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.c;
    opt.textContent = `${p.s} (${p.c}) - ${p.d}`;
    ocProdEl.appendChild(opt);
  });

  // Botões de mostrar/ocultar senha
  document.querySelectorAll('[data-toggle-password]').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.togglePassword);
      const mostrar = inp.type === 'password';
      inp.type = mostrar ? 'text' : 'password';
      btn.textContent = mostrar ? 'Ocultar' : 'Mostrar';
    });
  });

  // Fechar modais via botão [data-close], clique no fundo ou tecla ESC
  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-close]');
    if (closeBtn) fecharModal(closeBtn.dataset.close);
  });

  ['modalDetalhes', 'modalNovo', 'modalImportar', 'modalReceber'].forEach(id => {
    document.getElementById(id).addEventListener('click', (e) => {
      if (e.target.id === id) fecharModal(id);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['modalReceber', 'modalNovo', 'modalImportar', 'modalDetalhes'].forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) fecharModal(id);
      });
    }
  });

  // Navegação e cabeçalho
  document.getElementById('btnEntrarDemo').addEventListener('click', () => liberarAplicacao('operador.demo'));
  document.getElementById('btnNovoRomaneio').addEventListener('click', abrirModalNovo);
  document.getElementById('btnImportarJson').addEventListener('click', () => {
    document.getElementById('jsonInput').value = '';
    document.getElementById('modalImportar').classList.remove('hidden');
  });
  document.getElementById('btnRestaurarDemo').addEventListener('click', restaurarDadosDemo);
  document.getElementById('btnAbrirSenha').addEventListener('click', abrirTelaSenha);
  document.getElementById('btnVoltarSenha').addEventListener('click', voltarDaTelaSenha);
  document.getElementById('btnSair').addEventListener('click', sair);

  // Login e senha
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUser').value.trim() || 'operador.demo';
    const pass = document.getElementById('loginPassword').value;
    const senhaSalva = localStorage.getItem(STORAGE_KEYS.SENHA) || '123456';
    const errEl = document.getElementById('loginError');

    if (pass !== senhaSalva) {
      errEl.textContent = `Senha incorreta. (Dica demo: use "${senhaSalva}" ou clique em Entrar na Demonstração.)`;
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');
    liberarAplicacao(user);
  });

  document.getElementById('formAlterarSenha').addEventListener('submit', (e) => {
    e.preventDefault();
    const atual = document.getElementById('senhaAtual').value;
    const nova = document.getElementById('senhaNova').value;
    const confirma = document.getElementById('senhaConfirma').value;
    const senhaSalva = localStorage.getItem(STORAGE_KEYS.SENHA) || '123456';
    const errEl = document.getElementById('senhaError');

    errEl.classList.add('hidden');
    if (atual !== senhaSalva) {
      errEl.textContent = 'Senha atual incorreta.';
      errEl.classList.remove('hidden');
      return;
    }
    if (nova.length < 6 || nova !== confirma) {
      errEl.textContent = 'Verifique a nova senha (mínimo 6 caracteres) e a confirmação.';
      errEl.classList.remove('hidden');
      return;
    }
    localStorage.setItem(STORAGE_KEYS.SENHA, nova);
    alert('Senha da demonstração atualizada localmente.');
    voltarDaTelaSenha();
  });

  // Filtros e busca
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filtroAtual = btn.dataset.filter;
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.className = 'tab-btn px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200';
      });
      btn.className = 'tab-btn px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-900 text-white';
      renderizar();
    });
  });
  document.getElementById('searchInput').addEventListener('input', renderizar);

  // Delegação de cliques nos cards e no rodapé de detalhes
  const tratarAcaoRomaneio = (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'detalhes') abrirModalDetalhes(id);
    if (action === 'chegada') marcarChegada(id);
    if (action === 'receber') abrirModalReceber(id);
    if (action === 'editar') abrirModalEditar(id);
  };
  document.getElementById('romaneiosList').addEventListener('click', tratarAcaoRomaneio);
  document.getElementById('dRodape').addEventListener('click', tratarAcaoRomaneio);

  // Scanner IA (Demo)
  document.getElementById('btnSimularIA').addEventListener('click', async () => {
    const statusEl = document.getElementById('statusLeituraIA');
    statusEl.textContent = 'Simulando extração multimodal (romaneio impresso + mapa manuscrito)...';
    const dados = await simularExtracaoIA();
    aplicarDadosNoFormulario(dados);
    statusEl.textContent = 'Leitura simulada concluída! Confira os campos preenchidos e clique em Salvar Romaneio.';
  });

  document.getElementById('inputScanRomaneio').addEventListener('change', async (e) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const statusEl = document.getElementById('statusLeituraIA');
    statusEl.textContent = `Otimizando ${fileList.length} arquivo(s) no navegador...`;
    try {
      const resultado = await processarArquivosDemo(fileList);
      aplicarDadosNoFormulario(resultado.dados);
      statusEl.textContent = `Modo Demo: ${resultado.quantidade} arquivo(s) processado(s) (${resultado.totalKB} KB) e preenchimento simulado.`;
    } catch (err) {
      statusEl.textContent = 'Erro ao processar arquivo: ' + err.message;
    } finally {
      e.target.value = '';
    }
  });

  // Salvar Novo / Editar Romaneio
  document.getElementById('formNovo').addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('nEditId').value;
    const rom = document.getElementById('nRomaneio').value.trim();
    const carIni = document.getElementById('nCarInicio').value;
    const carFim = document.getElementById('nCarFim').value;

    const dadosBase = {
      id: editId || rom,
      romaneio: rom,
      viagem: document.getElementById('nViagem').value.trim(),
      dataSaida: document.getElementById('nDataSaida').value.trim(),
      tipoFrota: document.getElementById('nTipoFrota').value,
      placaPrevista: document.getElementById('nPlaca').value.trim().toUpperCase(),
      motoristaPrevisto: document.getElementById('nMotorista').value.trim(),
      totalCaixas: Number(document.getElementById('nTotalCaixas').value || 0),
      carregamento: {
        conferente: document.getElementById('nCarConferente').value.trim(),
        auxiliares: document.getElementById('nCarAuxiliares').value.trim(),
        inicio: carIni,
        fim: carFim,
        horario: formatarIntervalo(carIni, carFim)
      },
      enviados: {
        paletes: Number(document.getElementById('nPal').value || 0),
        chapatex: Number(document.getElementById('nCha').value || 0),
        cxsPlasticas: Number(document.getElementById('nCxs').value || 0),
        engradados: Number(document.getElementById('nEng').value || 0),
        cantoneiras: Number(document.getElementById('nCan').value || 0),
        barris: Number(document.getElementById('nBar').value || 0)
      },
      atualizadoEmTs: Date.now()
    };

    const idx = romaneios.findIndex(x => x.id === (editId || rom));
    if (idx >= 0) romaneios[idx] = { ...romaneios[idx], ...dadosBase };
    else romaneios.unshift({ ...dadosBase, status: 'EM_ROTA' });

    salvarRomaneios();
    fecharModal('modalNovo');
  });

  // Importar JSON
  document.getElementById('btnExecutarImportacao').addEventListener('click', () => {
    try {
      const arr = JSON.parse(document.getElementById('jsonInput').value);
      if (!Array.isArray(arr)) throw new Error('O JSON precisa ser uma lista [...]');
      for (const item of arr) {
        const rom = String(item.romaneio).trim();
        const carIni = item.carregamento?.inicio || '';
        const carFim = item.carregamento?.fim || '';
        const payload = {
          id: rom,
          romaneio: rom,
          status: item.status || 'EM_ROTA',
          viagem: item.viagem || '',
          dataSaida: item.dataSaida || '',
          tipoFrota: item.tipoFrota || 'Frota Própria',
          placaPrevista: (item.placaPrevista || '').toUpperCase(),
          motoristaPrevisto: item.motoristaPrevisto || '',
          totalCaixas: Number(item.totalCaixas || 0),
          carregamento: {
            conferente: item.carregamento?.conferente || '',
            auxiliares: item.carregamento?.auxiliares || '',
            inicio: carIni,
            fim: carFim,
            horario: item.carregamento?.horario || formatarIntervalo(carIni, carFim)
          },
          enviados: {
            paletes: Number(item.enviados?.paletes || 0),
            chapatex: Number(item.enviados?.chapatex || 0),
            cxsPlasticas: Number(item.enviados?.cxsPlasticas || 0),
            engradados: Number(item.enviados?.engradados || 0),
            cantoneiras: Number(item.enviados?.cantoneiras || 0),
            barris: Number(item.enviados?.barris || 0)
          },
          atualizadoEmTs: Date.now()
        };
        const idx = romaneios.findIndex(x => x.id === rom);
        if (idx >= 0) romaneios[idx] = { ...romaneios[idx], ...payload };
        else romaneios.unshift(payload);
      }
      salvarRomaneios();
      fecharModal('modalImportar');
      alert(`${arr.length} romaneio(s) importado(s) com sucesso!`);
    } catch (err) {
      alert('Erro no JSON: ' + err.message);
    }
  });

  // Recebimento CD: cálculo de divergência, ocorrências e submit
  document.getElementById('tabelaAtivos').addEventListener('input', (e) => {
    if (e.target.classList.contains('ativo-ret')) atualizarDif(e.target);
  });

  document.getElementById('rTeveAvaria').addEventListener('change', toggleOcorrencias);
  document.getElementById('rTeveDevolucao').addEventListener('change', toggleOcorrencias);

  document.getElementById('btnAddOcorrencia').addEventListener('click', () => {
    const cod = document.getElementById('ocProduto').value;
    const prod = CATALOGO.find(p => p.c === cod);
    const qtd = Number(document.getElementById('ocQtd').value || 0);
    if (!prod || qtd <= 0) return;
    ocorrenciasTemp.push({
      tipo: document.getElementById('ocTipo').value,
      codigo: prod.c,
      sigla: prod.s,
      descricao: prod.d,
      quantidade: qtd,
      unidade: document.getElementById('ocUnidade').value,
      conferente: usuarioAtual
    });
    renderOcorrencias();
  });

  document.getElementById('listaOcorrencias').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-oc]');
    if (!btn) return;
    ocorrenciasTemp.splice(Number(btn.dataset.removeOc), 1);
    renderOcorrencias();
  });

  document.getElementById('btnReverter').addEventListener('click', reverterRecebimento);

  document.getElementById('formReceber').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('rId').value;
    const idx = romaneios.findIndex(x => x.id === id);
    if (idx < 0) return;

    const retornados = {};
    let houveFalta = false;
    document.querySelectorAll('.ativo-ret').forEach(inp => {
      const val = Number(inp.value || 0);
      const env = Number(inp.dataset.env || 0);
      retornados[inp.dataset.key] = val;
      if (val < env) houveFalta = true;
    });

    const obs = document.getElementById('rObs').value.trim();
    if (houveFalta && !obs) {
      alert('Há falta de ativos retornáveis. Preencha o campo de Observações antes de confirmar.');
      return;
    }

    const recIni = document.getElementById('rRecInicio').value;
    const recFim = document.getElementById('rRecFim').value;

    romaneios[idx] = {
      ...romaneios[idx],
      status: 'RECEBIDO_CD',
      placaReal: document.getElementById('rPlacaReal').value.trim().toUpperCase(),
      motoristaReal: document.getElementById('rMotoristaReal').value.trim(),
      doca: document.getElementById('rDoca').value.trim(),
      recebidoPor: usuarioAtual,
      recebidoEm: new Date().toLocaleString('pt-BR'),
      recebimentoEquipe: {
        conferente: document.getElementById('rRecConferente').value.trim(),
        auxiliares: document.getElementById('rRecAuxiliares').value.trim(),
        inicio: recIni,
        fim: recFim,
        horario: formatarIntervalo(recIni, recFim)
      },
      retornados,
      teveAvaria: document.getElementById('rTeveAvaria').checked,
      teveDevolucao: document.getElementById('rTeveDevolucao').checked,
      ocorrencias: ocorrenciasTemp,
      observacoes: obs,
      atualizadoEmTs: Date.now()
    };

    salvarRomaneios();
    fecharModal('modalReceber');
  });

  // Restaura sessão se já estava logado
  const sessaoSalva = localStorage.getItem(STORAGE_KEYS.SESSION);
  if (sessaoSalva) liberarAplicacao(sessaoSalva);
}

inicializarEventos();
