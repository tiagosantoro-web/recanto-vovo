/*
  DADOS DO RECANTO VÓ TEREZA
  Edite aqui e gere o site de novo (veja o README). Só entram informações confirmadas:
  não acrescente preços, comodidades ou serviços sem confirmar com os donos.
*/
export const site = {
  nome: "Recanto Vó Tereza",
  descricao:
    "Um espaço reservado e tranquilo em meio à natureza, perfeito para descansar, reunir a família e aproveitar momentos especiais.",

  endereco: {
    rua: "Rua Ayub Abib Riskallah, nº 38",
    bairro: "Bairro Sebandilha",
    cidade: "Mairinque",
    estado: "SP",
    // Texto usado no mapa e no botão de rota. O nome ajuda o Google a achar o ponto exato.
    busca: "Recanto Vó Tereza, Rua Ayub Abib Riskallah, 38 - Sebandilha, Mairinque - SP",
    // Ponto exato do Recanto no Google Maps (enviado pelo cliente em 02/12/2026).
    latitude: -23.5964422,
    longitude: -47.2259424,
    mapsUrl:
      "https://www.google.com/maps/place/Recanto+V%C3%B3+Tereza/@-23.5964422,-47.2259424,664m/data=!3m2!1e3!4b1!4m6!3m5!1s0x94cf711b417067eb:0x5ad5ec1bdaec992b!8m2!3d-23.5964422!4d-47.2259424!16s%2Fg%2F11zzb3qwnz?hl=pt-BR",
  },

  capacidade: {
    pernoite: 20,
    dia: 30,
  },

  // WhatsApp: DDI 55 + DDD + número, só dígitos.
  whatsapp: "5511989855865",
  whatsappExibicao: "(11) 98985-5865",
  instagram: "chacararecantovotereza",

  // Mensagens que já abrem escritas no WhatsApp.
  mensagens: {
    geral: "Olá! Vim pelo site do Recanto Vó Tereza e gostaria de mais informações.",
    disponibilidade: "Olá! Vim pelo site do Recanto Vó Tereza e gostaria de consultar a disponibilidade de datas.",
  },

  // Nota pública do Google Maps (vista em 23/11/2026: 5,0 com 5 avaliações).
  // Atualize de vez em quando; null esconde o selo.
  avaliacaoGoogle: { nota: "5,0", total: 5 } as { nota: string; total: number } | null,

  // Distância aproximada até a capital (Mairinque fica a cerca de 70 km de São Paulo).
  distanciaSP: "cerca de 70 km de São Paulo",

  // Agenda de datas: endereço do app da Web da planilha do dono (google-apps-script/agenda.gs).
  // Vazio = o calendário não aparece. Veja "Agenda de datas" no README.
  agendaUrl: "https://script.google.com/macros/s/AKfycbyW5BmvlcRrzjl6oYZ4J0AHchi_5zgUNF9Gv2NW71U3eN9I1FhOg96hCJ6Pa8kboc6x/exec",

  // Endereço público do site (sem barra no final). Usado no Google e na prévia de links.
  siteUrl: "https://tiagosantoro-web.github.io/recanto-vovo",
};

export const linkGoogleMaps = site.endereco.mapsUrl;
const coordenadas = `${site.endereco.latitude},${site.endereco.longitude}`;

export function linkWhatsapp(mensagem: string = site.mensagens.geral): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

export const linkInstagram = `https://www.instagram.com/${site.instagram}/`;
export const enderecoCompleto = `${site.endereco.rua}, ${site.endereco.bairro}, ${site.endereco.cidade} – ${site.endereco.estado}`;
export const linkRota = `https://www.google.com/maps/dir/?api=1&destination=${coordenadas}`;
export const linkMapaEmbutido = `https://maps.google.com/maps?q=${coordenadas}&z=16&output=embed`;
