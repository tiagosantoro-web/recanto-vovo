/*
  AGENDA DO RECANTO VÓ TEREZA
  Script da planilha do Google em que o dono marca as datas já reservadas.
  O site lê só as datas (nunca a coluna de anotações). Como instalar: veja "Agenda de datas" no README.

  Na aba "Agenda", cada linha é uma reserva:
    A: Data inicial  (ex.: 20/12/2026)
    B: Data final    (opcional; vazio = só um dia)
    C: Anotação      (só o dono vê: nome do cliente, valor, sinal pago...)
  Para liberar uma data, apague a linha.
*/
const ABA = "Agenda";
// Código da planilha (o trecho entre /d/ e /edit no endereço dela). Só é necessário quando o
// script foi criado fora da planilha; criado por Extensões > Apps Script, pode ficar vazio.
const PLANILHA_ID = "";
const FUSO = "America/Sao_Paulo";
const MESES_A_FRENTE = 18;

/** Cria a aba com cabeçalho e formato de data, se ainda não existir. */
function aba_() {
  const planilha = PLANILHA_ID ? SpreadsheetApp.openById(PLANILHA_ID) : SpreadsheetApp.getActiveSpreadsheet();
  let aba = planilha.getSheetByName(ABA);
  if (!aba) {
    aba = planilha.insertSheet(ABA, 0);
    aba.appendRow(["Data inicial", "Data final (opcional)", "Anotação (só você vê)"]);
    aba.getRange("A1:C1").setFontWeight("bold").setBackground("#fde7ef");
    aba.setFrozenRows(1);
    aba.getRange("A2:B").setNumberFormat("dd/MM/yyyy");
    aba.setColumnWidths(1, 2, 150);
    aba.setColumnWidth(3, 320);
  }
  return aba;
}

/** Aceita data de verdade ou texto "dd/mm/aaaa". */
function data_(valor) {
  if (valor instanceof Date && !isNaN(valor)) return valor;
  const m = String(valor || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return null;
  const ano = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  return new Date(ano, Number(m[2]) - 1, Number(m[1]), 12);
}

function iso_(d) {
  return Utilities.formatDate(d, FUSO, "yyyy-MM-dd");
}

/** Lista de dias reservados (AAAA-MM-DD), de ontem até MESES_A_FRENTE meses. */
function reservadas_() {
  const aba = aba_();
  const linhas = aba.getLastRow();
  if (linhas < 2) return [];
  const inicio = iso_(new Date(Date.now() - 86400000));
  const limite = new Date();
  limite.setMonth(limite.getMonth() + MESES_A_FRENTE);
  const fim = iso_(limite);

  const dias = {};
  aba.getRange(2, 1, linhas - 1, 2).getValues().forEach(function (linha) {
    const de = data_(linha[0]);
    if (!de) return;
    const ate = data_(linha[1]) || de;
    const d = new Date(de.getFullYear(), de.getMonth(), de.getDate(), 12);
    // Proteção contra período digitado errado (ex.: ano trocado): no máximo 60 dias por linha.
    for (let i = 0; i < 60 && iso_(d) <= iso_(ate); i++) {
      const dia = iso_(d);
      if (dia >= inicio && dia <= fim) dias[dia] = true;
      d.setDate(d.getDate() + 1);
    }
  });
  return Object.keys(dias).sort();
}

/** O site chama este endereço para saber as datas ocupadas. */
function doGet() {
  const dados = { ok: true, reservadas: reservadas_() };
  return ContentService.createTextOutput(JSON.stringify(dados)).setMimeType(ContentService.MimeType.JSON);
}

/** Rode uma vez pelo editor (botão Executar) para criar a aba e conferir. */
function configurar() {
  aba_();
  Logger.log("Datas reservadas: " + JSON.stringify(reservadas_()));
}
