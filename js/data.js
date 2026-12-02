export const STORAGE_KEYS = {
  ROMANEIOS: 'conferid_demo_romaneios_v1',
  SESSION: 'conferid_demo_session_v1',
  SENHA: 'conferid_demo_senha_v1'
};

export const CATALOGO = [
  { c: 'BEB-101', s: 'AGMIN-12', d: 'Água Mineral Sem Gás 500ml (Fardo c/12)' },
  { c: 'BEB-102', s: 'AGCOM-12', d: 'Água Mineral Com Gás 500ml (Fardo c/12)' },
  { c: 'BEB-103', s: 'REFCOL-6', d: 'Refrigerante Cola 2L (Fardo c/6)' },
  { c: 'BEB-104', s: 'REFGUA-6', d: 'Refrigerante Guaraná 2L (Fardo c/6)' },
  { c: 'BEB-105', s: 'SUCLAR-12', d: 'Suco Integral Laranja 1L (Cx c/12)' },
  { c: 'BEB-106', s: 'SUCUVA-12', d: 'Suco Integral Uva 1L (Cx c/12)' },
  { c: 'BEB-107', s: 'CERVPL-12', d: 'Cerveja Pilsen Lata 350ml (Pack c/12)' },
  { c: 'BEB-108', s: 'ENERG-24', d: 'Bebida Energética 250ml (Cx c/24)' },
  { c: 'ALI-201', s: 'ARRT1-6', d: 'Arroz Branco Tipo 1 5kg (Fardo c/6)' },
  { c: 'ALI-202', s: 'FEICAR-10', d: 'Feijão Carioca Tipo 1 1kg (Fardo c/10)' },
  { c: 'ALI-203', s: 'ACUCRI-10', d: 'Açúcar Cristal 1kg (Fardo c/10)' },
  { c: 'ALI-204', s: 'CAFTO-20', d: 'Café Torrado e Moído 250g (Cx c/20)' },
  { c: 'ALI-205', s: 'OLEOSJ-20', d: 'Óleo de Soja Refinado 900ml (Cx c/20)' },
  { c: 'ALI-206', s: 'MACESP-20', d: 'Macarrão Espaguete 500g (Fardo c/20)' },
  { c: 'ALI-207', s: 'FARTRI-10', d: 'Farinha de Trigo 1kg (Fardo c/10)' },
  { c: 'ALI-208', s: 'LEITIN-12', d: 'Leite UHT Integral 1L (Cx c/12)' }
];

export const ATIVOS_CAMPOS = [
  { key: 'paletes', label: 'Paletes PBR' },
  { key: 'chapatex', label: 'Chapatex' },
  { key: 'cxsPlasticas', label: 'Caixas Plásticas' },
  { key: 'engradados', label: 'Engradados' },
  { key: 'cantoneiras', label: 'Cantoneiras' },
  { key: 'barris', label: 'Barris / Contentores' }
];

export const DADOS_INICIAIS_DEMO = [
  {
    id: '401204',
    romaneio: '401204',
    status: 'EM_ROTA',
    viagem: 'Rota Metropolitana Norte — Redes Supermercados',
    dataSaida: '02/12/2026',
    tipoFrota: 'Frota Própria',
    placaPrevista: 'BRA2E19',
    motoristaPrevisto: 'Marcos Vinicius Nogueira',
    totalCaixas: 540,
    carregamento: {
      conferente: 'Rafael Lima',
      auxiliares: 'Diego Souza, Caio Mendes',
      inicio: '05:10',
      fim: '06:05',
      horario: '05:10 - 06:05'
    },
    enviados: { paletes: 14, chapatex: 28, cxsPlasticas: 20, engradados: 48, cantoneiras: 12, barris: 0 },
    atualizadoEmTs: Date.now() - 1000 * 60 * 15
  },
  {
    id: '401203',
    romaneio: '401203',
    status: 'CHEGOU_CD',
    viagem: 'Rota Serra — Atacarejo Regional',
    dataSaida: '01/12/2026',
    tipoFrota: 'Agregado',
    placaPrevista: 'QRT4D81',
    motoristaPrevisto: 'Cláudio Henrique Dias',
    totalCaixas: 680,
    chegadaEmpresaEm: '02/12/2026 11:42:10',
    carregamento: {
      conferente: 'Eduardo Prado',
      auxiliares: 'Matheus Rocha',
      inicio: '04:30',
      fim: '05:45',
      horario: '04:30 - 05:45'
    },
    enviados: { paletes: 18, chapatex: 36, cxsPlasticas: 0, engradados: 60, cantoneiras: 24, barris: 4 },
    atualizadoEmTs: Date.now() - 1000 * 60 * 60 * 2
  },
  {
    id: '401202',
    romaneio: '401202',
    status: 'RECEBIDO_CD',
    viagem: 'Rota Litoral Sul — Bares e Restaurantes',
    dataSaida: '01/12/2026',
    tipoFrota: 'Frota Própria',
    placaPrevista: 'KLM8C33',
    placaReal: 'KLM8C33',
    motoristaPrevisto: 'André Luiz Ferreira',
    motoristaReal: 'André Luiz Ferreira',
    totalCaixas: 315,
    doca: 'Doca 03',
    chegadaEmpresaEm: '01/12/2026 16:15:00',
    recebidoEm: '01/12/2026 17:08:22',
    recebidoPor: 'operador.demo',
    carregamento: {
      conferente: 'Rafael Lima',
      auxiliares: 'Caio Mendes',
      inicio: '06:00',
      fim: '06:40',
      horario: '06:00 - 06:40'
    },
    recebimentoEquipe: {
      conferente: 'Renata Oliveira',
      auxiliares: 'Felipe Costa',
      inicio: '16:25',
      fim: '17:05',
      horario: '16:25 - 17:05'
    },
    enviados: { paletes: 8, chapatex: 16, cxsPlasticas: 15, engradados: 40, cantoneiras: 8, barris: 6 },
    retornados: { paletes: 6, chapatex: 16, cxsPlasticas: 15, engradados: 40, cantoneiras: 8, barris: 6 },
    teveAvaria: true,
    teveDevolucao: true,
    ocorrencias: [
      { tipo: 'Avaria', codigo: 'BEB-103', sigla: 'REFCOL-6', descricao: 'Refrigerante Cola 2L (Fardo c/6)', quantidade: 2, unidade: 'Fd', conferente: 'operador.demo' },
      { tipo: 'Devolução', codigo: 'ALI-208', sigla: 'LEITIN-12', descricao: 'Leite UHT Integral 1L (Cx c/12)', quantidade: 4, unidade: 'Cx', conferente: 'operador.demo' }
    ],
    observacoes: 'Faltaram 2 paletes PBR retidos no cliente Mercado Central (vale-palete nº 8841 anexado).',
    atualizadoEmTs: Date.now() - 1000 * 60 * 60 * 18
  },
  {
    id: '401201',
    romaneio: '401201',
    status: 'RECEBIDO_CD',
    viagem: 'Rota Interior Oeste — Distribuição Secos',
    dataSaida: '30/11/2026',
    tipoFrota: 'Transportadora Terceirizada',
    placaPrevista: 'JWX9A12',
    placaReal: 'JWX9A12',
    motoristaPrevisto: 'Sérgio Batista Gomes',
    motoristaReal: 'Sérgio Batista Gomes',
    totalCaixas: 820,
    doca: 'Doca 01',
    chegadaEmpresaEm: '01/12/2026 09:20:00',
    recebidoEm: '01/12/2026 10:15:40',
    recebidoPor: 'operador.demo',
    carregamento: {
      conferente: 'Eduardo Prado',
      auxiliares: 'Lucas Silva, Thiago Alves',
      inicio: '03:50',
      fim: '05:15',
      horario: '03:50 - 05:15'
    },
    recebimentoEquipe: {
      conferente: 'Renata Oliveira',
      auxiliares: 'Bruno Teixeira',
      inicio: '09:30',
      fim: '10:12',
      horario: '09:30 - 10:12'
    },
    enviados: { paletes: 22, chapatex: 44, cxsPlasticas: 0, engradados: 0, cantoneiras: 32, barris: 0 },
    retornados: { paletes: 22, chapatex: 44, cxsPlasticas: 0, engradados: 0, cantoneiras: 32, barris: 0 },
    teveAvaria: false,
    teveDevolucao: false,
    ocorrencias: [],
    observacoes: 'Retorno conferido sem divergências.',
    atualizadoEmTs: Date.now() - 1000 * 60 * 60 * 24
  }
];

export const EXEMPLOS_IA_DEMO = [
  {
    romaneio: '401205',
    dataSaida: '02/12/2026',
    tipoFrota: 'Frota Própria',
    viagem: 'Rota Centro-Oeste — Bebidas & Mercearia',
    totalCaixas: 495,
    placaPrevista: 'FXP7J44',
    motoristaPrevisto: 'Paulo Roberto Teixeira',
    carregamento: {
      conferente: 'Eduardo Prado',
      auxiliares: 'Vinicius Santos, Gustavo Melo',
      inicio: '04:45',
      fim: '05:35'
    },
    enviados: { paletes: 12, chapatex: 24, cxsPlasticas: 18, engradados: 35, cantoneiras: 10, barris: 2 }
  },
  {
    romaneio: '401206',
    dataSaida: '02/12/2026',
    tipoFrota: 'Agregado',
    viagem: 'Rota Litoral Leste — Atacado Bebidas',
    totalCaixas: 610,
    placaPrevista: 'HGT3B90',
    motoristaPrevisto: 'Leandro Castro Silva',
    carregamento: {
      conferente: 'Rafael Lima',
      auxiliares: 'Diego Souza, Caio Mendes',
      inicio: '05:20',
      fim: ''
    },
    enviados: { paletes: 16, chapatex: 32, cxsPlasticas: 24, engradados: 50, cantoneiras: 16, barris: 4 }
  }
];
