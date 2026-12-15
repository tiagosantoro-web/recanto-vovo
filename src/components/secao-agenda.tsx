"use client";

import { useSyncExternalStore } from "react";
import { agendaAtiva, modoDemo } from "@/lib/agenda";
import { Calendario } from "./calendario";
import { Reveal } from "./reveal";

const semInscricao = () => () => {};

/** true quando o calendário deve aparecer: planilha ligada ou demonstração (?agenda). */
export function useMostrarAgenda(): boolean {
  return useSyncExternalStore(semInscricao, () => agendaAtiva || modoDemo(), () => agendaAtiva);
}

/** Seção "Agenda": calendário com as datas livres e reservadas. */
export function SecaoAgenda() {
  const mostrar = useMostrarAgenda();
  if (!mostrar) return null;
  const demo = !agendaAtiva;

  return (
    <section id="agenda" aria-labelledby="agenda-titulo" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Agenda</p>
            <h2 id="agenda-titulo" className="mt-4 font-display text-4xl leading-[1.05] font-semibold text-forest sm:text-6xl">
              Veja as datas livres.
            </h2>
          </div>
          <p className="max-w-xs text-muted">Escolha a chegada e a saída no calendário e reserve pelo WhatsApp.</p>
        </Reveal>
        {demo ? (
          <p className="mt-8 rounded-2xl border border-dashed border-sage-deep bg-mist px-5 py-4 text-sm text-ink">
            <strong>Demonstração:</strong> as datas reservadas abaixo são só um exemplo. Quando a planilha do Recanto for ligada, o
            calendário mostra a agenda real.
          </p>
        ) : null}
        <Reveal className="mt-10">
          <Calendario />
        </Reveal>
      </div>
    </section>
  );
}
