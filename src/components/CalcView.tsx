import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const STEPS = [
  "Somando o que escorre em Uber e delivery",
  "Comparando a meta com o seu salário",
  "Distribuindo as 52 semanas de 2027",
];

interface CalcViewProps {
  onDone: () => void;
}

export function CalcView({ onDone }: CalcViewProps) {
  const reducedMotion = useReducedMotion();
  const [litCells, setLitCells] = useState<number>(reducedMotion ? 52 : 0);
  const [completedSteps, setCompletedSteps] = useState<number>(reducedMotion ? 3 : 0);

  useEffect(() => {
    if (reducedMotion) {
      onDone();
      return;
    }

    const timers: number[] = [];
    for (let k = 1; k <= 52; k++) {
      timers.push(window.setTimeout(() => setLitCells(k), 25 + k * 34));
    }
    STEPS.forEach((_, idx) => {
      timers.push(window.setTimeout(() => setCompletedSteps(idx + 1), 520 * (idx + 1)));
    });
    timers.push(window.setTimeout(onDone, 2100));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [onDone, reducedMotion]);

  return (
    <section
      id="v-calc"
      className="min-h-[100svh] vault-surface text-white flex flex-col overflow-hidden"
    >
      <div className="vault-grid-overlay absolute inset-0 pointer-events-none" aria-hidden="true" />

      <header className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-8 h-[60px] sm:h-[72px] flex items-center">
        <span className="font-sans-wide font-extrabold text-[17px] sm:text-[18px] tracking-tight text-white whitespace-nowrap shrink-0">
          Desafio <b className="text-[#f6c445]">10 Mil</b> 2027
        </span>
      </header>

      <div className="relative z-10 flex-1 w-full max-w-[640px] mx-auto px-5 pb-12 flex flex-col items-center justify-center text-center">
        <div
          id="cgrid"
          className="grid grid-cols-13 gap-[5px] sm:gap-[6px] w-full max-w-[420px] mx-auto"
          aria-hidden="true"
        >
          {Array.from({ length: 52 }, (_, idx) => (
            <div
              key={idx}
              className={`aspect-square rounded-[5px] transition-all duration-150 ${
                idx < litCells
                  ? "bg-[#f6c445] scale-100"
                  : "bg-[#164f3e] scale-95"
              }`}
            />
          ))}
        </div>

        <motion.h2
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="font-display text-[clamp(28px,4.4vw,42px)] font-semibold text-white mt-8"
        >
          Montando o seu plano…
        </motion.h2>

        <ul id="calc-steps" className="list-none p-0 mt-7 space-y-3 text-left max-w-[400px] mx-auto">
          {STEPS.map((label, idx) => {
            const done = idx < completedSteps;
            return (
              <li
                key={label}
                className={`flex items-center gap-3 text-[17px] transition-all duration-300 ${
                  done ? "opacity-100 text-white" : "opacity-30 text-[#cfe3d9]"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
                    done ? "bg-[#f6c445] text-[#10231c]" : "bg-[#164f3e] text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>{label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
