/*
  ESPAÇOS DE FOTO
  Para colocar uma foto real, salve o arquivo em public/fotos/ com o nome indicado em `arquivo`
  (pode ser .jpg, .jpeg, .png ou .webp) e gere o site de novo. Enquanto o arquivo não existir,
  aparece uma paisagem ilustrada com a identificação da foto no canto, nunca uma imagem quebrada.
*/
import type { Clima } from "@/components/paisagem";

export type EspacoDeFoto = {
  /** Nome do arquivo em public/fotos/, sem a extensão. */
  arquivo: string;
  /** Identificação mostrada no espaço reservado. */
  rotulo: string;
  /** Texto alternativo (acessibilidade e Google). */
  alt: string;
  /** Horário da paisagem ilustrada que aparece enquanto não há foto. */
  clima: Clima;
};

export const fotoCapa: EspacoDeFoto = {
  arquivo: "capa",
  rotulo: "Foto de capa – vista da chácara",
  alt: "Vista da chácara Recanto Vó Tereza",
  clima: "amanhecer",
};

export const fotoRecanto: EspacoDeFoto = {
  arquivo: "recanto",
  rotulo: "Imagem 01 – Foto da chácara",
  alt: "A chácara Recanto Vó Tereza em meio à natureza",
  clima: "dia",
};

export const galeria: EspacoDeFoto[] = [
  { arquivo: "galeria-01", rotulo: "Foto 01 – Salão com churrasqueira e sinuca", alt: "Salão do Recanto Vó Tereza com churrasqueira, forno a lenha, balcão, TV e mesa de sinuca", clima: "noite" },
  { arquivo: "galeria-02", rotulo: "Foto 02 – Piscina com vista para a serra", alt: "Piscina do Recanto Vó Tereza com o muro de madeira e a serra ao fundo", clima: "amanhecer" },
  { arquivo: "galeria-03", rotulo: "Foto 03 – Quarto", alt: "Quarto do Recanto Vó Tereza com cama de casal, camas de solteiro e beliches", clima: "entardecer" },
  { arquivo: "galeria-04", rotulo: "Foto 04 – Mesas para festas", alt: "Mesas com toalhas e arranjos montadas na área externa do Recanto Vó Tereza", clima: "dia" },
  { arquivo: "galeria-05", rotulo: "Foto 05 – Salão coberto com toldos", alt: "Entrada do salão coberto do Recanto Vó Tereza, com toldos, mesa e sinuca", clima: "noite" },
  { arquivo: "galeria-06", rotulo: "Foto 06 – Piscina e varanda", alt: "Piscina do Recanto Vó Tereza e a casa com varanda de balaústres", clima: "dia" },
  { arquivo: "galeria-07", rotulo: "Foto 07 – Vista aérea", alt: "Vista aérea do Recanto Vó Tereza, com a casa e a piscina em meio ao verde", clima: "amanhecer" },
];
