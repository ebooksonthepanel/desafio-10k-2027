import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { brl } from "../types";

export interface HabitItem {
  n: string;
  f: number;
  p: number;
  y: number;
}

interface SpendingComparisonChartProps {
  habits: HabitItem[];
  weeklyGoal: number;
  meta: number;
}

const REDUCTION_OPTIONS = [
  { rate: 0.3, label: "−30%" },
  { rate: 0.5, label: "−50%" },
  { rate: 0.7, label: "−70%" },
] as const;

export function SpendingComparisonChart({
  habits,
  weeklyGoal,
  meta,
}: SpendingComparisonChartProps) {
  const reducedMotion = useReducedMotion();
  const [reductionRate, setReductionRate] = useState<number>(0.5);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const totalCurrent = habits.reduce((sum, h) => sum + h.y, 0);
  const totalOptimized = habits.reduce((sum, h) => sum + Math.round(h.y * (1 - reductionRate)), 0);
  const totalSaved = Math.max(0, totalCurrent - totalOptimized);
  const savedWeeks = weeklyGoal > 0 ? totalSaved / weeklyGoal : 0;
  const savedMetaPct = meta > 0 ? Math.min(999, Math.round((totalSaved / meta) * 100)) : 0;

  const maxCategoryValue = Math.max(100, ...habits.map((h) => h.y));
  const yTicks = [maxCategoryValue, Math.round(maxCategoryValue * 0.5), 0];

  const activeHabit = focusedIndex !== null ? habits[focusedIndex] : null;

  return (
    <div
      className="mt-8 sm:mt-10 bg-[var(--bg)] border border-[var(--line)] rounded-[20px] sm:rounded-[24px] p-4 sm:p-7"
      aria-label="Gráfico de barras comparando gastos atuais com gastos otimizados"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
        <div>
          <h3 className="font-display text-[clamp(20px,4.5vw,26px)] text-[var(--ink)] font-semibold">
            Gastos atuais vs. otimizados no ano
          </h3>
          <p className="text-[var(--mute)] text-[14px] sm:text-[15px] mt-1 mb-0">
            Simule o corte nos hábitos editando a planilha ou escolhendo uma meta de redução:
          </p>
        </div>

        <div
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-[12px] bg-[var(--card)] border border-[var(--line)] w-full sm:w-auto shrink-0"
          role="group"
          aria-label="Simular nível de redução nos gastos"
        >
          {REDUCTION_OPTIONS.map((opt) => {
            const active = reductionRate === opt.rate;
            return (
              <button
                key={opt.rate}
                type="button"
                aria-pressed={active}
                onClick={() => setReductionRate(opt.rate)}
                className={`min-h-[44px] sm:min-h-[38px] px-3 sm:px-4 py-1.5 rounded-[9px] text-[13.5px] font-semibold border-0 cursor-pointer whitespace-nowrap tabular-nums transition-colors duration-150 ${
                  active
                    ? "bg-[#0f4c3a] text-white shadow-sm"
                    : "bg-transparent text-[var(--mute)] hover:text-[var(--ink)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Mobile-First Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 py-4 border-b border-[var(--line)]">
        <div>
          <span className="text-[12.5px] text-[var(--mute)] block">Atual por ano</span>
          <b className="font-sans-wide font-extrabold text-[20px] sm:text-[24px] text-[#e8573f] tabular-nums">
            {brl(totalCurrent)}
          </b>
        </div>
        <div>
          <span className="text-[12.5px] text-[var(--mute)] block">
            Otimizado (−{Math.round(reductionRate * 100)}%)
          </span>
          <b className="font-sans-wide font-extrabold text-[20px] sm:text-[24px] text-[#0f4c3a] dark:text-[#4ade80] tabular-nums">
            {brl(totalOptimized)}
          </b>
        </div>
        <div className="col-span-2 sm:col-span-1 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--line)]">
          <span className="text-[12.5px] text-[var(--mute)] block">Economia liberada</span>
          <b className="font-sans-wide font-extrabold text-[20px] sm:text-[24px] text-[var(--ink)] tabular-nums">
            +{brl(totalSaved)}
            <span className="text-[12.5px] sm:text-[13px] font-medium text-[var(--mute)] ml-1.5">
              ({savedWeeks.toFixed(1).replace(".", ",")} sem · {savedMetaPct}%)
            </span>
          </b>
        </div>
      </div>

      {totalCurrent === 0 ? (
        <div className="py-8 text-center text-[var(--mute)] text-[14.5px]">
          Nenhum gasto marcado em Uber, delivery ou lanche. Edite as células amarelas acima para
          comparar os gastos aqui.
        </div>
      ) : (
        <div className="pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4 text-[13px]">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[var(--ink)] font-medium">
                <span className="w-3 h-3 rounded-[3px] bg-[#e8573f] inline-block" aria-hidden="true" />
                Atual
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink)] font-medium">
                <span
                  className="w-3 h-3 rounded-[3px] bg-[#0f4c3a] dark:bg-[#2bb686] inline-block"
                  aria-hidden="true"
                />
                Otimizado
              </span>
            </div>

            <div className="text-[12.5px] sm:text-[13px] text-[var(--mute)] tabular-nums">
              {activeHabit ? (
                <span>
                  <strong className="text-[var(--ink)]">{activeHabit.n}:</strong>{" "}
                  {brl(activeHabit.y)} →{" "}
                  <strong className="text-[#0f4c3a] dark:text-[#4ade80]">
                    {brl(activeHabit.y * (1 - reductionRate))}
                  </strong>{" "}
                  (−{brl(activeHabit.y * reductionRate)})
                </span>
              ) : (
                <span>Toque em uma categoria para detalhar</span>
              )}
            </div>
          </div>

          {/* Grouped Bar Chart */}
          <div
            className="grid grid-cols-[46px_minmax(0,1fr)] sm:grid-cols-[64px_minmax(0,1fr)] gap-2 sm:gap-3 items-stretch"
            onMouseLeave={() => setFocusedIndex(null)}
          >
            <div className="flex flex-col justify-between h-[185px] sm:h-[215px] text-right pr-1.5 text-[11px] sm:text-[12px] text-[var(--mute)] font-mono-data tabular-nums pb-0.5">
              {yTicks.map((tick, idx) => (
                <span key={idx} className="truncate">
                  {brl(tick)}
                </span>
              ))}
            </div>

            <div className="relative">
              <div
                className="absolute inset-x-0 top-0 h-[185px] sm:h-[215px] flex flex-col justify-between pointer-events-none"
                aria-hidden="true"
              >
                <div className="border-t border-dashed border-[var(--line)]" />
                <div className="border-t border-dashed border-[var(--line)]" />
                <div className="border-t border-[var(--line)]" />
              </div>

              <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-7">
                {habits.map((h, idx) => {
                  const optimizedY = h.y * (1 - reductionRate);
                  const currentPct = Math.max(h.y > 0 ? 5 : 0, (h.y / maxCategoryValue) * 100);
                  const optimizedPct = Math.max(
                    optimizedY > 0 ? 5 : 0,
                    (optimizedY / maxCategoryValue) * 100
                  );
                  const isFocused = focusedIndex === idx;
                  const shortName = h.n === "Lanche e café na rua" ? "Lanche na rua" : h.n;

                  return (
                    <button
                      key={h.n}
                      type="button"
                      onMouseEnter={() => setFocusedIndex(idx)}
                      onFocus={() => setFocusedIndex(idx)}
                      onClick={() => setFocusedIndex(isFocused ? null : idx)}
                      aria-label={`${h.n}: atual ${brl(h.y)}, otimizado ${brl(optimizedY)} por ano`}
                      className="group flex flex-col items-stretch text-left bg-transparent border-0 p-0 cursor-pointer focus:outline-none min-h-[44px]"
                    >
                      <div
                        className={`h-[185px] sm:h-[215px] pt-6 flex items-end justify-center gap-1.5 sm:gap-3 px-1 sm:px-3 rounded-t-[10px] transition-colors duration-150 ${
                          isFocused ? "bg-[var(--card)]/70" : ""
                        }`}
                      >
                        <div className="flex-1 max-w-[44px] h-full flex flex-col justify-end items-center">
                          <span className="text-[10px] sm:text-[11.5px] font-semibold text-[#e8573f] tabular-nums mb-1 whitespace-nowrap">
                            {h.y > 0 ? brl(h.y) : "R$ 0"}
                          </span>
                          <motion.div
                            initial={reducedMotion ? { scaleY: 1 } : { scaleY: 0 }}
                            whileInView={{ scaleY: 1 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                              duration: reducedMotion ? 0 : 0.5,
                              delay: reducedMotion ? 0 : idx * 0.06,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            style={{ height: `${currentPct}%` }}
                            className="w-full rounded-t-[6px] sm:rounded-t-[8px] bg-[#e8573f] origin-bottom"
                          />
                        </div>

                        <div className="flex-1 max-w-[44px] h-full flex flex-col justify-end items-center">
                          <span className="text-[10px] sm:text-[11.5px] font-semibold text-[#0f4c3a] dark:text-[#4ade80] tabular-nums mb-1 whitespace-nowrap">
                            {optimizedY > 0 ? brl(optimizedY) : "R$ 0"}
                          </span>
                          <motion.div
                            initial={reducedMotion ? { scaleY: 1 } : { scaleY: 0 }}
                            whileInView={{ scaleY: 1 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                              duration: reducedMotion ? 0 : 0.5,
                              delay: reducedMotion ? 0 : idx * 0.06 + 0.08,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            style={{ height: `${optimizedPct}%` }}
                            className="w-full rounded-t-[6px] sm:rounded-t-[8px] bg-[#0f4c3a] dark:bg-[#2bb686] origin-bottom"
                          />
                        </div>
                      </div>

                      <div className="pt-2.5 text-center">
                        <span className="block text-[12.5px] sm:text-[14px] font-bold text-[var(--ink)] leading-tight">
                          {shortName}
                        </span>
                        <span className="block text-[11px] sm:text-[12px] text-[var(--mute)] tabular-nums mt-0.5">
                          {h.y > 0 ? `−${brl(h.y - optimizedY)}` : "—"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
