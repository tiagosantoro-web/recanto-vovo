"use client";

import { useState, useSyncExternalStore } from "react";
import { feriados } from "@/data/feriados";
import { linkWhatsapp, site } from "@/data/site";
import { useAgenda } from "@/lib/agenda";
import { dataCompleta, diaCurto, hojeSP, somarDias } from "@/lib/datas";
import { ChevronIcon, WhatsappIcon } from "./icons";

const semInscricao = () => () => {};
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const SEMANA_LONGA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const MESES_A_FRENTE = 12;

const nomeFeriado = new Map(feriados.map((feriado) => [feriado.data, feriado.nome]));

/** "2026-12" + deslocamento em meses. */
function mesMais(base: string, n: number): string {
  const [ano, mes] = base.split("-").map(Number);
  const total = ano * 12 + (mes - 1) + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}

function diasDoMes(mes: string): { vazios: number; dias: string[] } {
  const [ano, m] = mes.split("-").map(Number);
  const vazios = new Date(Date.UTC(ano, m - 1, 1)).getUTCDay();
  const total = new Date(Date.UTC(ano, m, 0)).getUTCDate();
  return { vazios, dias: Array.from({ length: total }, (_, i) => `${mes}-${String(i + 1).padStart(2, "0")}`) };
}

function periodo(de: string, ate: string): string[] {
  const dias = [de];
  while (dias[dias.length - 1] < ate) dias.push(somarDias(dias[dias.length - 1], 1));
  return dias;
}

type Props = { className?: string };

/** Calendário de datas livres e reservadas, lido da planilha do dono. */
export function Calendario({ className = "" }: Props) {
  // Antes de o navegador saber a data de hoje, usa o mês em que o site foi gerado.
  const hoje = useSyncExternalStore(semInscricao, hojeSP, () => "");
  const { pronta, reservadas } = useAgenda();
  const [deslocamento, setDeslocamento] = useState(0);
  const [chegada, setChegada] = useState("");
  const [saida, setSaida] = useState("");
  const [aviso, setAviso] = useState("");

  const mesAtual = (hoje || "2026-12-15").slice(0, 7);
  const meses = [mesMais(mesAtual, deslocamento), mesMais(mesAtual, deslocamento + 1)];

  function escolher(dia: string) {
    setAviso("");
    if (!chegada || saida || dia <= chegada) {
      setChegada(dia);
      setSaida("");
      return;
    }
    const ocupado = periodo(chegada, dia).find((d) => reservadas.has(d));
    if (ocupado) {
      setAviso(`O dia ${diaCurto(ocupado)} já está reservado. Escolha outro período.`);
      setChegada(dia);
      setSaida("");
      return;
    }
    setSaida(dia);
  }

  const selecionados = new Set(chegada ? periodo(chegada, saida || chegada) : []);
  const texto = chegada
    ? saida
      ? `Olá! Vim pelo site do Recanto Vó Tereza e vi no calendário que o período de ${diaCurto(chegada)} (${dataCompleta(chegada)}) a ${diaCurto(saida)} (${dataCompleta(saida)}) está livre. Gostaria de reservar!`
      : `Olá! Vim pelo site do Recanto Vó Tereza e vi no calendário que o dia ${diaCurto(chegada)} (${dataCompleta(chegada)}) está livre. Gostaria de reservar!`
    : site.mensagens.disponibilidade;

  return (
    <div className={`rounded-[2rem] border border-line bg-white p-5 shadow-soft sm:p-8 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setDeslocamento((n) => Math.max(0, n - 1))}
          disabled={deslocamento === 0}
          aria-label="Mês anterior"
          className="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-forest transition-colors hover:border-forest disabled:cursor-default disabled:opacity-30"
        >
          <ChevronIcon direction="left" className="size-5" />
        </button>
        <p className="text-sm text-muted" aria-live="polite">
          {pronta ? "Toque na chegada e depois na saída" : "Carregando a agenda…"}
        </p>
        <button
          type="button"
          onClick={() => setDeslocamento((n) => Math.min(MESES_A_FRENTE - 1, n + 1))}
          disabled={deslocamento >= MESES_A_FRENTE - 1}
          aria-label="Próximo mês"
          className="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-forest transition-colors hover:border-forest disabled:cursor-default disabled:opacity-30"
        >
          <ChevronIcon direction="right" className="size-5" />
        </button>
      </div>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        {meses.map((mes, indice) => {
          const { vazios, dias } = diasDoMes(mes);
          return (
            <div key={mes} className={`mx-auto w-full max-w-[22rem] ${indice === 1 ? "hidden md:block" : ""}`}>
              <p className="text-center font-display text-2xl font-semibold text-forest capitalize">
                {MESES[Number(mes.slice(5)) - 1]} <span className="text-muted">{mes.slice(0, 4)}</span>
              </p>
              <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[0.68rem] font-bold tracking-[0.1em] text-muted uppercase" aria-hidden>
                {SEMANA.map((letra, i) => (
                  <span key={i}>{letra}</span>
                ))}
              </div>
              <ul className="mt-2 grid grid-cols-7 gap-1">
                {Array.from({ length: vazios }, (_, i) => (
                  <li key={`v${i}`} aria-hidden />
                ))}
                {dias.map((dia) => {
                  const numero = Number(dia.slice(8));
                  const passado = !hoje || dia < hoje;
                  const reservado = reservadas.has(dia);
                  const feriado = nomeFeriado.get(dia);
                  const selecionado = selecionados.has(dia);
                  const semana = SEMANA_LONGA[new Date(`${dia}T12:00:00Z`).getUTCDay()];
                  const descricao = `${numero} de ${MESES[Number(dia.slice(5, 7)) - 1]}, ${semana}${feriado ? `, feriado de ${feriado}` : ""}`;

                  if (passado || !pronta) {
                    return (
                      <li key={dia} className="grid aspect-square place-items-center rounded-xl text-sm text-muted/45">
                        <span aria-label={descricao}>{numero}</span>
                      </li>
                    );
                  }
                  if (reservado) {
                    return (
                      <li
                        key={dia}
                        className="relative grid aspect-square place-items-center rounded-xl bg-[#fbe3e3] text-sm font-semibold text-[#a3302f] line-through decoration-2"
                        aria-label={`${descricao}: reservado`}
                        title={`Reservado${feriado ? ` · ${feriado}` : ""}`}
                      >
                        {numero}
                      </li>
                    );
                  }
                  return (
                    <li key={dia}>
                      <button
                        type="button"
                        onClick={() => escolher(dia)}
                        aria-pressed={selecionado}
                        aria-label={`${descricao}: livre`}
                        title={feriado ? `${feriado} · livre` : "Livre"}
                        className={`relative grid aspect-square w-full cursor-pointer place-items-center rounded-xl text-sm font-bold transition-colors ${
                          selecionado ? "bg-[#128c4b] text-white" : "bg-[#e2f5e9] text-[#14663a] hover:bg-[#c8ecd5]"
                        } ${dia === hoje ? "ring-2 ring-[#128c4b]/50" : ""}`}
                      >
                        {numero}
                        {feriado ? (
                          <span className={`absolute bottom-1 size-1.5 rounded-full ${selecionado ? "bg-white" : "bg-[#e0901b]"}`} aria-hidden />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
        <li className="inline-flex items-center gap-2">
          <span className="size-4 rounded-md bg-[#e2f5e9] ring-1 ring-[#14663a]/25" aria-hidden /> Livre
        </li>
        <li className="inline-flex items-center gap-2">
          <span className="size-4 rounded-md bg-[#fbe3e3] ring-1 ring-[#a3302f]/25" aria-hidden /> Reservado
        </li>
        <li className="inline-flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-[#e0901b]" aria-hidden /> Feriado
        </li>
      </ul>

      <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink" aria-live="polite">
          {aviso ? (
            <span className="font-semibold text-[#a3302f]">{aviso}</span>
          ) : chegada ? (
            <>
              Selecionado: <strong>{diaCurto(chegada)}</strong>
              {saida ? (
                <>
                  {" "}
                  a <strong>{diaCurto(saida)}</strong>
                </>
              ) : null}
            </>
          ) : (
            "Escolha uma data livre para consultar."
          )}
        </p>
        <a
          href={linkWhatsapp(texto)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-sm font-bold tracking-[0.06em] text-white uppercase shadow-[0_14px_30px_-14px_rgb(18_140_75/0.9)] transition-transform hover:-translate-y-0.5"
        >
          <WhatsappIcon className="size-5" />
          {chegada ? "Reservar esta data" : "Falar no WhatsApp"}
        </a>
      </div>
      <p className="mt-3 text-xs text-muted">A agenda é atualizada pelo próprio Recanto. A reserva só vale depois de confirmada pelo WhatsApp.</p>
    </div>
  );
}
