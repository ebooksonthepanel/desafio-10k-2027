export const CHECKOUT = "https://pay.cakto.com.br/33rs8ad_1459671";
export const STORAGE_KEY = "d10k";

export type Modelo = "Fixo" | "Crescente";

export type QuizKey = "salario" | "uber" | "delivery" | "cafe" | "meta" | "nome";

export interface QuizAnswers {
  salario?: number;
  uber?: number;
  delivery?: number;
  cafe?: number;
  meta?: number;
  nome?: string;
  cid?: string;
  metaOrig?: number;
  modelo?: Modelo;
  done?: number;
}

export interface QuestionItem {
  k: QuizKey;
  t: string;
  h: string;
  type?: "money" | "text";
  chips?: number[];
  o?: [string, number][];
}

export const QUESTIONS: QuestionItem[] = [
  {
    k: "salario",
    t: "Quanto cai na sua conta por mês?",
    h: "O salário líquido, já com descontos. Se varia, use a média.",
    type: "money",
    chips: [2000, 3000, 4500, 6000, 8000],
  },
  {
    k: "uber",
    t: "Quantas corridas de Uber ou 99 você faz por semana?",
    h: "Conte ida e volta como duas.",
    o: [
      ["Nenhuma", 0],
      ["1 ou 2", 2],
      ["3 ou 4", 4],
      ["5 ou mais", 6],
    ],
  },
  {
    k: "delivery",
    t: "Quantas vezes por semana você pede delivery?",
    h: "iFood, Rappi, pedido pelo WhatsApp, tudo conta.",
    o: [
      ["Nenhuma", 0],
      ["1 vez", 1],
      ["2 ou 3", 3],
      ["4 ou mais", 5],
    ],
  },
  {
    k: "cafe",
    t: "Quantas vezes por semana você come ou toma café na rua?",
    h: "Lanche da tarde, padaria, almoço fora do trabalho.",
    o: [
      ["Nunca", 0],
      ["1 ou 2", 2],
      ["3 a 5", 4],
      ["Todo dia", 7],
    ],
  },
  {
    k: "meta",
    t: "Quanto você quer ter guardado em dezembro de 2027?",
    h: "Se não couber no seu salário, a planilha te mostra a maior meta possível.",
    o: [
      ["R$ 5 mil", 5000],
      ["R$ 10 mil", 10000],
      ["R$ 15 mil", 15000],
      ["R$ 20 mil", 20000],
    ],
  },
  {
    k: "nome",
    t: "Como a sua planilha deve te chamar?",
    h: "Só o primeiro nome. Ele vai aparecer no seu plano.",
    type: "text",
  },
];

export const SEL_CELL: Record<QuizKey, string> = {
  salario: "B2",
  uber: "B3",
  delivery: "B4",
  cafe: "B5",
  meta: "B7",
  nome: "A1",
};

export const brl = (v: number) => "R$ " + Math.round(v).toLocaleString("pt-BR");

export const brl2 = (v: number) =>
  "R$ " +
  v.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const newId = (): string =>
  (typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2)
  ).replace(/[^a-zA-Z0-9-]/g, "");

export const getCheckoutUrl = (cid?: string): string =>
  cid ? `${CHECKOUT}?callback=${cid}` : CHECKOUT;

export function getDaysText(): string {
  const now = new Date();
  const target = new Date(2027, 0, 4);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.ceil((target.getTime() - today.getTime()) / 864e5);
  if (days > 1) return `Faltam ${days} dias para a semana 1.`;
  if (days === 1) return "A semana 1 começa amanhã.";
  return "O desafio já começou: comece pela semana atual.";
}

export function loadAnswers(): QuizAnswers {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") as QuizAnswers;
  } catch {
    return {};
  }
}

export function saveAnswers(answers: QuizAnswers): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  } catch {
    // Ignore storage quota errors
  }
}
