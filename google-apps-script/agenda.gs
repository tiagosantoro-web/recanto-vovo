/*
  AGENDA DO RECANTO VÓ TEREZA
  Planilha em que o dono marca cada dia como Disponível ou Reservado.
  O site lê só os dias reservados (nunca a coluna de anotações). Veja "Agenda de datas" no README.

  Aba "Agenda": uma linha por dia, de hoje até AGENDA_ATE.
    A: Data   B: Dia da semana   C: Situação (Disponível / Reservado)   D: Feriado   E: Anotação (só o dono vê)
  Para reservar, troque a coluna Situação para "Reservado". Para liberar, volte para "Disponível".

  Para estender a agenda (ex.: incluir 2028), mude AGENDA_ATE e rode "montarAgenda" de novo:
  ele mantém as situações e anotações que já existem.
*/
const ABA = "Agenda";
// Código da planilha (o trecho entre /d/ e /edit no endereço dela). Só é necessário quando o
// script foi criado fora da planilha; criado por Extensões > Apps Script, pode ficar vazio.
const PLANILHA_ID = "";
const FUSO = "America/Sao_Paulo";
const AGENDA_ATE = "2027-12-31";
const DISPONIVEL = "Disponível";
const RESERVADO = "Reservado";
const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// Feriados nacionais (mesma lista do site, em src/data/feriados.ts).
const FERIADOS = {
  "2026-12-25": "Natal",
  "2027-01-01": "Confraternização Universal",
  "2027-02-08": "Carnaval",
  "2027-02-09": "Carnaval",
  "2027-03-26": "Sexta-feira Santa",
  "2027-04-21": "Tiradentes",
  "2027-05-01": "Dia do Trabalho",
  "2027-05-27": "Corpus Christi",
  "2027-09-07": "Independência",
  "2027-10-12": "Nossa Senhora Aparecida",
  "2027-11-02": "Finados",
  "2027-11-15": "Proclamação da República",
  "2027-11-20": "Consciência Negra",
  "2027-12-25": "Natal",
};

function planilha_() {
  return PLANILHA_ID ? SpreadsheetApp.openById(PLANILHA_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function iso_(d) {
  return Utilities.formatDate(d, FUSO, "yyyy-MM-dd");
}

/** Aceita data de verdade ou texto "dd/mm/aaaa". */
function data_(valor) {
  if (valor instanceof Date && !isNaN(valor)) return valor;
  const m = String(valor || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return null;
  const ano = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  return new Date(ano, Number(m[2]) - 1, Number(m[1]), 12);
}

/**
 * Monta (ou estende) a aba Agenda com todos os dias de hoje até AGENDA_ATE.
 * Rode pelo editor: escolha "montarAgenda" e clique em Executar.
 */
function montarAgenda() {
  const ss = planilha_();
  let aba = ss.getSheetByName(ABA);
  if (!aba) aba = ss.insertSheet(ABA, 0);

  // Guarda o que já foi marcado (situação e anotação), para não perder nada ao refazer.
  const anteriores = {};
  if (aba.getLastRow() > 1) {
    aba.getRange(2, 1, aba.getLastRow() - 1, Math.max(5, aba.getLastColumn())).getValues().forEach(function (linha) {
      const d = data_(linha[0]);
      if (!d) return;
      const situacao = String(linha[2] || "");
      anteriores[iso_(d)] = {
        situacao: /^reserv/i.test(situacao) ? RESERVADO : DISPONIVEL,
        anotacao: linha[4] || "",
      };
    });
  }

  // Do dia mais antigo já marcado (ou de hoje) até AGENDA_ATE.
  const hoje = iso_(new Date());
  const inicio = Object.keys(anteriores).sort()[0] < hoje ? Object.keys(anteriores).sort()[0] : hoje;
  const linhas = [];
  const p = inicio.split("-").map(Number);
  const d = new Date(p[0], p[1] - 1, p[2], 12);
  while (iso_(d) <= AGENDA_ATE) {
    const dia = iso_(d);
    const antes = anteriores[dia] || { situacao: DISPONIVEL, anotacao: "" };
    linhas.push([new Date(d), SEMANA[d.getDay()], antes.situacao, FERIADOS[dia] || "", antes.anotacao]);
    d.setDate(d.getDate() + 1);
  }

  aba.clear();
  aba.clearConditionalFormatRules();
  aba.getRange(1, 1, aba.getMaxRows(), aba.getMaxColumns()).clearDataValidations();

  aba.getRange(1, 1, 1, 5).setValues([["Data", "Dia da semana", "Situação", "Feriado", "Anotação (só você vê)"]])
    .setFontWeight("bold").setBackground("#fde7ef");
  aba.setFrozenRows(1);
  const corpo = aba.getRange(2, 1, linhas.length, 5);
  corpo.setValues(linhas);
  aba.getRange(2, 1, linhas.length, 1).setNumberFormat("dd/MM/yyyy");

  // Coluna Situação: lista com as duas opções.
  const situacoes = aba.getRange(2, 3, linhas.length, 1);
  situacoes.setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList([DISPONIVEL, RESERVADO], true).setAllowInvalid(false).build()
  );

  // Cores: reservado em vermelho, disponível em verde; fins de semana e feriados em negrito.
  const tudo = aba.getRange(2, 1, linhas.length, 5);
  aba.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(RESERVADO).setBackground("#fbe3e3").setFontColor("#a3302f").setBold(true).setRanges([situacoes]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(DISPONIVEL).setBackground("#e2f5e9").setFontColor("#14663a").setRanges([situacoes]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=OR(WEEKDAY($A2,2)>5,$D2<>"")').setBold(true).setRanges([aba.getRange(2, 1, linhas.length, 2)]).build(),
  ]);

  aba.setColumnWidth(1, 110);
  aba.setColumnWidth(2, 120);
  aba.setColumnWidth(3, 130);
  aba.setColumnWidth(4, 190);
  aba.setColumnWidth(5, 320);
  tudo.setVerticalAlignment("middle");

  // Linhas sobrando no fim da aba.
  const sobra = aba.getMaxRows() - (linhas.length + 1);
  if (sobra > 0) aba.deleteRows(linhas.length + 2, sobra);

  // Protege Data, Dia da semana e Feriado com um aviso (evita apagar sem querer).
  aba.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function (pr) { pr.remove(); });
  [1, 2, 4].forEach(function (coluna) {
    aba.getRange(2, coluna, linhas.length, 1).protect().setDescription("Coluna fixa da agenda").setWarningOnly(true);
  });

  // Remove a aba padrão vazia, se existir.
  ["Página1", "Sheet1"].forEach(function (nome) {
    const extra = ss.getSheetByName(nome);
    if (extra && extra.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(extra);
  });

  ss.setActiveSheet(aba);
  Logger.log("Agenda montada: " + linhas.length + " dias, até " + AGENDA_ATE + ".");
}

/** Dias marcados como Reservado (AAAA-MM-DD), de ontem em diante. */
function reservadas_() {
  const aba = planilha_().getSheetByName(ABA);
  if (!aba || aba.getLastRow() < 2) return [];
  const desde = iso_(new Date(Date.now() - 86400000));
  const dias = [];
  aba.getRange(2, 1, aba.getLastRow() - 1, 3).getValues().forEach(function (linha) {
    const d = data_(linha[0]);
    if (!d || !/^reserv/i.test(String(linha[2] || ""))) return;
    const dia = iso_(d);
    if (dia >= desde) dias.push(dia);
  });
  return dias.sort();
}

/** O site chama este endereço para saber as datas ocupadas. */
function doGet() {
  const dados = { ok: true, reservadas: reservadas_() };
  return ContentService.createTextOutput(JSON.stringify(dados)).setMimeType(ContentService.MimeType.JSON);
}
