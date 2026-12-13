import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Plus,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Modelo,
  QuizAnswers,
  brl,
  brl2,
  getCheckoutUrl,
  getDaysText,
} from "../types";
import { MiniSheet } from "./MiniSheet";
import { SpendingComparisonChart } from "./SpendingComparisonChart";
import { ConfettiBurst } from "./ConfettiBurst";

interface OfferViewProps {
  answers: QuizAnswers;
  onUpdateField: (key: "salario" | "uber" | "delivery" | "cafe" | "meta", val: number) => void;
  onApplyLive: () => void;
  onUseSafeGoal: (safeGoal: number) => void;
  onUndoSafeGoal: () => void;
  onRedo: () => void;
  celebrate?: boolean;
  onCelebrationEnd?: () => void;
  onSetModelo?: (m: Modelo) => void;
}

const INCLUDED_ITEMS: [string, string][] = [
  [
    "Planilha personalizada com seus dados",
    "Já chega preenchida com seu nome, salário, meta e hábitos do teste.",
  ],
  [
    "Caça aos vazamentos e simulador de cortes",
    "Mostra quanto cada hábito custa no ano e quantas semanas você economiza.",
  ],
  [
    "Desafio de 52 semanas automático",
    "Escolha entre modelo fixo, crescente ou decrescente com datas de 2027.",
  ],
  [
    "Kit Janeiro no Azul + Quadro para imprimir",
    "Guia para atravessar IPVA e IPTU e quadro visual para acompanhar cada depósito.",
  ],
];

const FAQ_ITEMS: [string, string][] = [
  [
    "Funciona para quem ganha pouco?",
    "Sim. Se R$ 10 mil não couber no orçamento, a planilha mostra a maior meta realista para você (R$ 3, 4 ou 5 mil) para você não desistir no caminho.",
  ],
  [
    "Preciso saber mexer em Excel?",
    "Não. Você digita poucos números nas células amarelas e o resto calcula sozinho no Excel, no Google Planilhas ou no celular.",
  ],
  [
    "E se eu falhar uma semana?",
    "A planilha mostra como dividir o valor atrasado nas semanas seguintes. Uma semana apertada não quebra o desafio.",
  ],
  [
    "Como recebo e como funciona a garantia?",
    "Logo após o pagamento você baixa a planilha personalizada na hora. Se não servir, tem 7 dias para pedir reembolso integral.",
  ],
];

export function OfferView({
  answers,
  onUpdateField,
  onApplyLive,
  onUseSafeGoal,
  onUndoSafeGoal,
  onSetModelo,
  onRedo,
  celebrate = false,
  onCelebrationEnd,
}: OfferViewProps) {
  const reducedMotion = useReducedMotion();
  const salario = Math.max(500, answers.salario || 3000);
  const meta = Math.max(500, answers.meta || 10000);
  const uber = answers.uber || 0;
  const delivery = answers.delivery || 0;
  const cafe = answers.cafe || 0;
  const nome = answers.nome || "Você";

  const sem = meta / 52;
  const mes = meta / 12;
  const pct = mes / salario;
  const pctRounded = Math.round(pct * 100);
  const fac = meta / 1378;
  const modelo: Modelo = answers.modelo === "Crescente" ? "Crescente" : "Fixo";
  const fixo = modelo === "Fixo";
  const weekVal = (n: number) => (fixo ? meta / 52 : fac * n);
  const accVal = (n: number) => (fixo ? (meta / 52) * n : fac * ((n * (n + 1)) / 2));

  const habits = [
    { n: "Uber ou 99", f: uber, p: 22, y: uber * 22 * 52 },
    { n: "Delivery", f: delivery, p: 40, y: delivery * 40 * 52 },
    { n: "Lanche e café na rua", f: cafe, p: 12, y: cafe * 12 * 52 },
  ];
  const vaz = habits.reduce((s, h) => s + h.y, 0);

  const safeGoal = Math.max(1000, Math.floor((salario * 0.15 * 12) / 500) * 500);
  const showSafeComparison = pct > 0.2 && safeGoal < meta;

  const [displaySem, setDisplaySem] = useState<number>(reducedMotion ? sem : 0);
  const [barsReady, setBarsReady] = useState<boolean>(Boolean(reducedMotion));
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [dockVisible, setDockVisible] = useState<boolean>(false);

  const heroRef = useRef<HTMLElement>(null);
  const bigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) {
      setDisplaySem(sem);
      return;
    }
    const t0 = performance.now();
    const duration = 800;
    let frame = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setDisplaySem(sem * (1 - (1 - k) ** 3));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [sem, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setBarsReady(true);
      return;
    }
    setBarsReady(false);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setBarsReady(true));
    });
    return () => cancelAnimationFrame(id);
  }, [meta, reducedMotion]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setDockVisible(!entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const buyHref = getCheckoutUrl(answers.cid);
  const daysText = getDaysText();

  const verdict =
    pct <= 0.15
      ? {
          cls: "bg-[#d5f0e1] text-[#10231c]",
          icon: CheckCircle2,
          txt: `A meta usa ${pctRounded}% do seu salário. Dá para fazer com folga se você guardar no dia do pagamento.`,
        }
      : pct <= 0.25
        ? {
            cls: "bg-[#fff1c2] text-[#10231c]",
            icon: AlertTriangle,
            txt: `A meta usa ${pctRounded}% do seu salário. É desafiadora, mas possível mexendo nos vazamentos certos.`,
          }
        : {
            cls: "bg-[#f8d7d3] text-[#10231c]",
            icon: AlertTriangle,
            txt: `A meta usa ${pctRounded}% do seu salário, o que é puxado. A planilha calcula a maior meta que cabe para você, sem chute.`,
          };

  const VerdictIcon = verdict.icon;

  return (
    <div id="v-offer">
      <ConfettiBurst active={celebrate} onComplete={onCelebrationEnd} />
      {/* 1. Plano & Resultado (Mobile-first Hero) */}
      <section ref={heroRef} className="res vault-surface text-white pb-12 sm:pb-16 overflow-hidden">
        <div className="vault-grid-overlay absolute inset-0 pointer-events-none" aria-hidden="true" />

        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-8">
          <header className="h-[60px] sm:h-[72px] flex items-center justify-between gap-3">
            <span className="font-sans-wide font-extrabold text-[16px] sm:text-[18px] tracking-tight text-white whitespace-nowrap shrink-0">
              Desafio <b className="text-[#f6c445]">10 Mil</b> 2027
            </span>
            <button
              id="redo"
              type="button"
              onClick={onRedo}
              className="inline-flex items-center gap-1.5 text-[#cfe3d9] hover:text-white font-semibold text-[14px] sm:text-[15px] min-h-[44px] bg-transparent border-0 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Refazer teste</span>
            </button>
          </header>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          >
            <p id="r-lead" className="text-[#cfe3d9] mt-3 sm:mt-4 mb-1.5 text-[16px] sm:text-[19px]">
              {nome}, para ter {brl(meta)} em dezembro de 2027, guarde em média
            </p>

            <div
              ref={bigRef}
              id="r-big"
              aria-live="polite"
              className="font-sans-wide font-extrabold text-[clamp(48px,13vw,116px)] leading-none text-[#f6c445] tabular-nums tracking-tight"
            >
              {brl(displaySem)}
              <span className="text-[0.28em] text-white font-bold ml-1.5">por semana</span>
            </div>

            {/* Compact 3-Metric Strip */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3.5 my-6 sm:my-7">
              <div className="bg-[#0a3a2c]/95 border border-white/10 rounded-[16px] sm:rounded-[20px] p-4 sm:p-5">
                <b id="r-mes" className="block font-sans-wide font-extrabold text-[22px] sm:text-[28px] tabular-nums text-white">
                  {brl(mes)}
                </b>
                <span className="text-[#a9c8b9] text-[13px] sm:text-[14.5px]">
                  por mês ({brl2(meta / 365)}/dia)
                </span>
              </div>

              <div className="bg-[#0a3a2c]/95 border border-white/10 rounded-[16px] sm:rounded-[20px] p-4 sm:p-5">
                <b id="r-vaz" className="block font-sans-wide font-extrabold text-[22px] sm:text-[28px] tabular-nums text-white">
                  {brl(vaz)}
                </b>
                <span className="text-[#a9c8b9] text-[13px] sm:text-[14.5px]">
                  vazando por ano
                </span>
              </div>

              <div className="col-span-2 md:col-span-1 bg-[#0a3a2c]/95 border border-white/10 rounded-[16px] sm:rounded-[20px] p-4 sm:p-5">
                <b id="r-pct" className="block font-sans-wide font-extrabold text-[22px] sm:text-[28px] tabular-nums text-white">
                  {Math.round(Math.min(vaz / meta, 9.99) * 100)}%
                </b>
                <span className="text-[#a9c8b9] text-[13px] sm:text-[14.5px]">
                  da sua meta vai nesses hábitos por ano
                </span>
              </div>
            </div>

            {/* 52-Week Progressive Bar Chart */}
            <div
              onMouseLeave={() => setHoveredBar(null)}
              className="bg-[#0a3a2c]/95 border border-white/10 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6 mb-5"
            >
              <div className="flex justify-between gap-2 flex-wrap text-[#b6d2c5] text-[13px] sm:text-[14px] mb-3">
                <span className="inline-flex rounded-full bg-black/25 p-1 gap-1" role="group" aria-label="Como você quer guardar">
                  {(["Fixo", "Crescente"] as Modelo[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={modelo === m}
                      onClick={() => onSetModelo?.(m)}
                      className={`rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                        modelo === m ? "bg-[#f6c445] text-[#10231c]" : "text-[#cfe3d9] hover:text-white"
                      }`}
                    >
                      {m === "Fixo" ? "Valor igual toda semana" : "Começa menor e cresce"}
                    </button>
                  ))}
                </span>
                <span id="p-last" className="tabular-nums font-medium text-[#f6c445]">
                  {hoveredBar !== null
                    ? `Sem. ${hoveredBar}: ${brl2(weekVal(hoveredBar))} · Total ${brl(accVal(hoveredBar))}`
                    : fixo
                      ? `${brl2(meta / 52)} toda semana, ${brl2(meta / 12)} por mês`
                      : `${brl2(+fac.toFixed(2))} na sem. 1 → ${brl2(+(fac * 52).toFixed(2))} na sem. 52`}
                </span>
              </div>

              <div id="bars" className="flex items-end gap-[2px] sm:gap-[3px] h-[112px] sm:h-[144px]">
                {Array.from({ length: 52 }, (_, idx) => {
                  const weekNum = idx + 1;
                  const heightPct = fixo ? 62 : (weekNum / 52) * 100;
                  const isHovered = hoveredBar === weekNum;
                  return (
                    <button
                      key={weekNum}
                      type="button"
                      aria-label={`Semana ${weekNum}: ${brl2(weekVal(weekNum))}`}
                      onMouseEnter={() => setHoveredBar(weekNum)}
                      onFocus={() => setHoveredBar(weekNum)}
                      onClick={() => setHoveredBar(hoveredBar === weekNum ? null : weekNum)}
                      className="flex-1 h-full flex items-end p-0 border-0 bg-transparent cursor-pointer focus:outline-none"
                    >
                      <span
                        className={`w-full block rounded-t-[2px] sm:rounded-t-[3px] origin-bottom transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                          isHovered ? "bg-[#ffe596]" : "bg-[#f6c445] hover:bg-[#ffe187]"
                        }`}
                        style={{
                          height: `${heightPct}%`,
                          transform: barsReady ? "scaleY(1)" : "scaleY(0)",
                          transitionDelay: reducedMotion ? "0ms" : `${idx * 10}ms`,
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between text-[#8ab2a2] text-[12px] mt-2 tabular-nums">
                <span>Jan</span>
                <span>Abr</span>
                <span>Jul</span>
                <span>Out</span>
                <span>Dez</span>
              </div>
            </div>

            {/* Verdict */}
            {!showSafeComparison && (
              <div
                id="r-ver"
                className={`flex items-start gap-2.5 px-4 py-3.5 rounded-[14px] text-[15px] font-semibold mb-6 max-w-[52em] ${verdict.cls}`}
              >
                <VerdictIcon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{verdict.txt}</span>
              </div>
            )}

            {/* Safe Goal Rule (>20% of salary -> recommend 15%) */}
            {showSafeComparison && (
              <motion.div
                id="safe"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6"
              >
                <div className="rounded-[18px] p-4 sm:p-5 border-2 border-[#2c6b56] bg-[#0a3a2c]/60">
                  <span className="font-bold text-[14px] text-[#cfe3d9]">Meta escolhida</span>
                  <b className="block font-sans-wide font-extrabold text-[28px] sm:text-[32px] my-1 tabular-nums text-white">
                    {brl(meta)}
                  </b>
                  <small className="text-[13.5px] text-[#a9c8b9] block">
                    {brl(meta / 52)}/sem · {pctRounded}% do salário. Qualquer imprevisto aperta o plano.
                  </small>
                </div>

                <div className="rounded-[18px] p-4 sm:p-5 bg-white text-[#10231c] shadow-lg">
                  <span className="font-bold text-[14px] text-[#0f4c3a]">
                    Recomendação: meta segura
                  </span>
                  <b className="block font-sans-wide font-extrabold text-[28px] sm:text-[32px] my-1 tabular-nums text-[#10231c]">
                    {brl(safeGoal)}
                  </b>
                  <small className="text-[13.5px] text-[#53665d] block">
                    {brl(safeGoal / 52)}/sem · {Math.round((safeGoal / 12 / salario) * 100)}% do salário.
                    Cabe mesmo num mês apertado.
                  </small>
                  <div className="mt-3.5">
                    <button
                      id="use-safe"
                      type="button"
                      onClick={() => {
                        onUseSafeGoal(safeGoal);
                        bigRef.current?.scrollIntoView({
                          behavior: reducedMotion ? "auto" : "smooth",
                          block: "center",
                        });
                      }}
                      className="btn-coin min-h-[44px] text-[15px] px-5 w-full sm:w-auto"
                    >
                      Usar a meta segura
                    </button>
                  </div>
                </div>

                <p className="md:col-span-2 text-[#cfe3d9] text-[14px] m-0">
                  Juntar {brl(safeGoal)} sem falhar vale mais do que mirar {brl(meta)} e desistir em
                  março.
                </p>
              </motion.div>
            )}

            {!showSafeComparison && answers.metaOrig && (
              <div id="safe" className="mb-6">
                <p className="text-[#cfe3d9] text-[14.5px] m-0">
                  Meta ajustada para {brl(meta)}.{" "}
                  <button
                    id="undo-safe"
                    type="button"
                    onClick={onUndoSafeGoal}
                    className="bg-transparent border-0 text-[#f6c445] underline font-semibold cursor-pointer p-0 text-[14.5px]"
                  >
                    Voltar para {brl(answers.metaOrig)}
                  </button>
                </p>
              </div>
            )}

            <a className="btn-coin buy group w-full sm:w-auto" href={buyHref}>
              <span>Quero minha planilha por R$ 27</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
            <p className="text-[#a9c8b9] text-[13.5px] sm:text-[14.5px] mt-3 text-center sm:text-left">
              {daysText} Entrega imediata com os seus dados · Garantia de 7 dias.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Simulação Financeira: Mini Planilha + Gráfico Comparativo */}
      <section className="py-12 sm:py-16 bg-[var(--card)] border-b border-[var(--line)]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[clamp(26px,5.8vw,40px)] text-[var(--ink)]">
                Simule sua planilha agora
              </h2>
              <p className="text-[var(--mute)] mt-3 mb-5 max-w-[30em] text-[15.5px] sm:text-[17px]">
                Altere as células amarelas para testar o impacto de reduzir Uber, delivery ou lanches
                no seu plano de 2027.
              </p>
              <button
                id="apply"
                type="button"
                onClick={() => {
                  onApplyLive();
                  window.scrollTo({
                    top: 0,
                    behavior: reducedMotion ? "auto" : "smooth",
                  });
                }}
                className="btn-coin w-full sm:w-auto"
              >
                Atualizar meu plano
              </button>
            </div>

            <div className="lg:col-span-7">
              <MiniSheet
                id="xl-live"
                answers={answers}
                editable
                onChangeField={onUpdateField}
                ariaLabel="Mini planilha editável com seus dados"
              />
            </div>
          </div>

          <SpendingComparisonChart habits={habits} weeklyGoal={sem} meta={meta} />
        </div>
      </section>

      {/* 3. O que você recebe + Como funciona + Oferta única (Consolidado e minimalista) */}
      <section className="py-12 sm:py-16 bg-[var(--bg)] border-b border-[var(--line)]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[clamp(26px,5.8vw,40px)] text-[var(--ink)] mb-6">
              Tudo que vem na planilha
            </h2>

            <div id="items" className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {INCLUDED_ITEMS.map(([title, desc]) => (
                <div key={title} className="py-4 flex items-start gap-3">
                  <Check
                    className="w-5 h-5 text-[#0f4c3a] dark:text-[#4ade80] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <b className="block text-[16.5px] sm:text-[17.5px] text-[var(--ink)]">
                      {title}
                    </b>
                    <p className="mt-0.5 mb-0 text-[14.5px] sm:text-[15px] text-[var(--mute)]">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Compact 3-Step Horizontal / Stacked Timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-7 pt-2">
              {[
                ["01", "Baixe na hora", "Abre no Excel, Sheets ou celular."],
                ["02", "Ajuste em 15 min", "Troque pelas suas despesas reais."],
                ["03", "Marque 52 semanas", "Começa segunda, 4 de janeiro."],
              ].map(([num, title, copy]) => (
                <div key={num} className="flex sm:block items-baseline gap-3">
                  <span className="font-sans-wide font-extrabold text-[15px] text-[#e8573f] tabular-nums shrink-0">
                    {num}
                  </span>
                  <div>
                    <b className="text-[15.5px] text-[var(--ink)] block">{title}</b>
                    <span className="text-[13.5px] text-[var(--mute)]">{copy}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Single Conversion Card */}
          <div className="lg:col-span-5 vault-surface text-white rounded-[22px] sm:rounded-[24px] p-6 sm:p-8 border border-white/10">
            <div className="flex items-baseline justify-between gap-4">
              <div className="font-sans-wide font-extrabold text-[clamp(48px,10vw,68px)] leading-none text-[#f6c445] tabular-nums">
                R$ 27
              </div>
              <span className="text-[13.5px] text-[#cfe3d9] font-medium">Pagamento único</span>
            </div>

            <p id="anchor" className="mt-3 mb-6 text-[#cfe3d9] text-[15px] leading-relaxed">
              {uber > 0 ? "Menos do que duas corridas de Uber. " : ""}
              {fixo ? `${nome}, seu plano é guardar ${brl2(meta / 52)} toda semana.` : `${nome}, sua semana 1 começa com ${brl2(+(meta / 1378).toFixed(2))} no modelo crescente.`}
            </p>

            <a className="btn-coin buy group w-full" href={buyHref}>
              <span>Garantir minha planilha</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>

            <div className="mt-5 pt-4 border-t border-white/12 flex items-start gap-3 text-[13.5px] text-[#cfe3d9]">
              <ShieldCheck className="w-5 h-5 text-[#f6c445] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-white">Garantia de 7 dias:</strong> se não fizer sentido
                para você, devolvemos 100% pela plataforma.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FAQ Compacto + Rodapé Discreto */}
      <section className="py-12 sm:py-16 bg-[var(--bg)]">
        <div className="max-w-[820px] mx-auto px-4 sm:px-8">
          <h2 className="font-display text-[clamp(24px,5.2vw,34px)] text-[var(--ink)] mb-5">
            Perguntas frequentes
          </h2>

          <div id="faq" className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {FAQ_ITEMS.map(([q, a], idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-4 min-h-[52px] flex items-center justify-between gap-4 text-left font-bold text-[16px] sm:text-[17.5px] text-[var(--ink)] bg-transparent border-0 cursor-pointer"
                  >
                    <span>{q}</span>
                    <Plus
                      className={`w-5 h-5 shrink-0 text-[#e8573f] transition-transform duration-200 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-[var(--mute)] pb-4 pt-0 m-0 text-[14.5px] sm:text-[15.5px] leading-relaxed">
                        {a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="pb-24 pt-2 text-[12.5px] sm:text-[13px] text-[var(--mute)] bg-[var(--bg)]">
        <div className="max-w-[820px] mx-auto px-4 sm:px-8">
          Desafio 10 Mil 2027 é um material educativo de organização financeira. Não é recomendação
          de investimento e não garante resultado: o valor guardado depende dos depósitos que você
          fizer.
        </div>
      </footer>

      {/* Mobile-First Sticky Bottom Dock (<= 15% mobile height) */}
      <div
        id="dock"
        className={`fixed left-0 right-0 bottom-0 bg-[#0a3a2c]/95 backdrop-blur-md border-t border-white/12 text-white px-4 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] flex gap-3 justify-center items-center z-20 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          dockVisible ? "translate-y-0" : "translate-y-[115%]"
        }`}
      >
        <span id="d-txt" className="hidden sm:inline text-[14.5px] text-[#cfe3d9] tabular-nums">
          Seu plano: {brl(sem)}/sem até {brl(meta)}
        </span>
        <a
          className="btn-coin buy min-h-[46px] text-[15px] w-full sm:w-auto"
          href={buyHref}
        >
          Garantir planilha · R$ 27
        </a>
      </div>
    </div>
  );
}
