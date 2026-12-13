import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { brl, brl2 } from "../types";

interface IntroViewProps {
  onStart: () => void;
}

export function IntroView({ onStart }: IntroViewProps) {
  const reducedMotion = useReducedMotion();
  const [filled, setFilled] = useState<number>(reducedMotion ? 52 : 0);
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setFilled(52);
      return;
    }
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setFilled(current);
      if (current >= 52) {
        window.clearInterval(timer);
      }
    }, 38);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const activeWeek = hoveredWeek ?? filled;
  const cumulativeTotal = (10000 / 1378) * ((activeWeek * (activeWeek + 1)) / 2);
  const hoveredDeposit = hoveredWeek ? (10000 / 1378) * hoveredWeek : null;

  return (
    <section
      id="v-intro"
      className="min-h-[100svh] vault-surface text-white flex flex-col overflow-hidden"
    >
      <div className="vault-grid-overlay absolute inset-0 pointer-events-none" aria-hidden="true" />

      <header className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-8 h-[60px] sm:h-[72px] flex items-center justify-between">
        <span className="font-sans-wide font-extrabold text-[17px] sm:text-[18px] tracking-tight text-white whitespace-nowrap shrink-0">
          Desafio <b className="text-[#f6c445]">10 Mil</b> 2027
        </span>
      </header>

      <div className="relative z-10 flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-8 pb-8 sm:pb-12 pt-2 lg:pt-0 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-14 items-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <h1 className="font-display text-[clamp(32px,7.5vw,64px)] leading-[1.04] font-semibold text-white">
            Quanto você precisa guardar por semana para ter R$ 10 mil em dezembro?
          </h1>

          <p className="text-[16px] sm:text-[19px] text-[#cfe3d9] max-w-[29em] mt-4 mb-6 sm:mt-5 sm:mb-8 leading-relaxed">
            Responda 6 perguntas sobre o seu salário e os gastos que escorrem sem você perceber. No
            fim, você vê o seu número.
          </p>

          <button
            id="start"
            type="button"
            onClick={onStart}
            className="btn-coin group w-full sm:w-auto"
          >
            <span>Descobrir meu número</span>
            <ArrowRight
              className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>

          <p className="text-[13.5px] sm:text-[14.5px] text-[#a9c8b9] mt-3.5 text-center sm:text-left">
            Leva 1 minuto e não pede cadastro.
          </p>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 22, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <div
            aria-label="Quadro do desafio com 52 semanas"
            onMouseLeave={() => setHoveredWeek(null)}
            className="bg-[#0a3a2c]/95 border border-white/12 rounded-[22px] sm:rounded-[28px] p-5 sm:p-7 shadow-[0_32px_70px_-24px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap text-[#a9c8b9] text-[13.5px] sm:text-[14.5px] mb-1.5">
              <span>
                {hoveredDeposit !== null
                  ? `Depósito da semana ${hoveredWeek}: ${brl2(hoveredDeposit)}`
                  : "Guardado no desafio"}
              </span>
              <span id="wk" className="tabular-nums font-medium text-[#d8ebe1]">
                Semana {activeWeek} de 52
              </span>
            </div>

            <div
              id="tot"
              className="font-sans-wide font-extrabold text-[clamp(38px,9vw,72px)] leading-none text-[#f6c445] tabular-nums mb-4 sm:mb-5 transition-colors"
            >
              {brl(cumulativeTotal)}
            </div>

            <div
              id="grid"
              className="grid grid-cols-13 gap-[4px] sm:gap-[6px]"
              role="group"
              aria-label="Semanas 1 a 52"
            >
              {Array.from({ length: 52 }, (_, idx) => {
                const weekNum = idx + 1;
                const isOn = idx < activeWeek;
                const isFocused = hoveredWeek === weekNum;
                return (
                  <button
                    key={weekNum}
                    type="button"
                    aria-label={`Semana ${weekNum}: depósito de ${brl2((10000 / 1378) * weekNum)}`}
                    onMouseEnter={() => setHoveredWeek(weekNum)}
                    onFocus={() => setHoveredWeek(weekNum)}
                    onClick={() => setHoveredWeek(hoveredWeek === weekNum ? null : weekNum)}
                    className={`aspect-square rounded-[4px] sm:rounded-[6px] border-0 p-0 cursor-pointer transition-all duration-200 ${
                      isOn
                        ? isFocused
                          ? "bg-[#ffe187] scale-110 shadow-[0_0_14px_rgba(246,196,69,0.7)]"
                          : "bg-[#f6c445] hover:bg-[#ffe187] hover:scale-105"
                        : "bg-[#164f3e] hover:bg-[#1f6a54]"
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex justify-between text-[#8ab2a2] text-[12px] sm:text-[13px] mt-3 tabular-nums">
              <span>Janeiro</span>
              <span>Julho</span>
              <span>Dezembro</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
