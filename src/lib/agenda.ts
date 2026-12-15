"use client";

import { useEffect, useSyncExternalStore } from "react";
import { site } from "@/data/site";

/**
 * Datas reservadas, lidas da planilha do Google do dono (google-apps-script/agenda.gs).
 * Só o dono edita a planilha; o site apenas lê a lista de dias ocupados.
 * Com `agendaUrl` vazio em site.ts, nada disso aparece e o site funciona como antes.
 */
export const agendaAtiva = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(site.agendaUrl);

type Estado = { pronta: boolean; demo: boolean; reservadas: ReadonlySet<string> };

/** Com ?agenda no link e a planilha ainda não ligada: calendário de exemplo, para mostrar ao cliente. */
export function modoDemo(): boolean {
  return !agendaAtiva && typeof window !== "undefined" && new URLSearchParams(window.location.search).has("agenda");
}

/** Datas de exemplo: o 1º e o 3º fins de semana a partir de hoje (sábado e domingo). */
function datasDemo(): string[] {
  const iso = (d: Date) => d.toLocaleDateString("en-CA");
  const sabados: Date[] = [];
  for (let i = 1; sabados.length < 3; i++) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + i);
    if (d.getDay() === 6) sabados.push(d);
  }
  return [sabados[0], sabados[2]].flatMap((sabado) => [iso(sabado), iso(new Date(sabado.getTime() + 86_400_000))]);
}

const EVENTO = "recanto:agenda";
const CACHE = "recanto:agenda";
const ATUALIZAR_A_CADA = 60_000;
const VAZIO: Estado = { pronta: false, demo: false, reservadas: new Set() };
let estado: Estado = VAZIO;
let buscando: Promise<void> | null = null;

function definir(dias: unknown, salvar: boolean) {
  if (!Array.isArray(dias)) return;
  const lista = dias.filter((dia): dia is string => typeof dia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dia)).sort();
  if (salvar) {
    try {
      localStorage.setItem(CACHE, JSON.stringify(lista));
    } catch {
      // Navegação privada: segue sem guardar.
    }
  }
  estado = { pronta: true, demo: false, reservadas: new Set(lista) };
  window.dispatchEvent(new Event(EVENTO));
}

function carregar(): Promise<void> {
  buscando ??= fetch(site.agendaUrl, { cache: "no-store" })
    .then((resposta) => resposta.json())
    .then((dados) => {
      if (dados?.ok) definir(dados.reservadas, true);
    })
    .catch(() => {
      // Sem conexão: mantém a última lista conhecida.
    })
    .finally(() => {
      buscando = null;
    });
  return buscando;
}

function inscrever(callback: () => void) {
  window.addEventListener(EVENTO, callback);
  return () => window.removeEventListener(EVENTO, callback);
}

let iniciada = false;

/** `pronta` fica true quando já há uma lista (do cache deste aparelho ou da planilha). */
export function useAgenda(): Estado {
  useEffect(() => {
    if (modoDemo() && !estado.pronta) {
      estado = { pronta: true, demo: true, reservadas: new Set(datasDemo()) };
      window.dispatchEvent(new Event(EVENTO));
      return;
    }
    if (!agendaAtiva) return;
    if (!iniciada) {
      iniciada = true;
      try {
        const cache = JSON.parse(localStorage.getItem(CACHE) ?? "null");
        if (Array.isArray(cache)) definir(cache, false);
      } catch {
        // Cache inválido.
      }
    }
    carregar();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") carregar();
    }, ATUALIZAR_A_CADA);
    return () => window.clearInterval(timer);
  }, []);
  return useSyncExternalStore(inscrever, () => estado, () => VAZIO);
}
