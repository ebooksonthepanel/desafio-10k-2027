import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { QUESTIONS, QuizAnswers, QuizKey, SEL_CELL, brl } from "../types";
import { MiniSheet } from "./MiniSheet";

interface QuizViewProps {
  stepIndex: number;
  answers: QuizAnswers;
  onAnswer: (key: QuizKey, value: number | string) => void;
  onBack: () => void;
}

export function QuizView({ stepIndex, answers, onAnswer, onBack }: QuizViewProps) {
  const reducedMotion = useReducedMotion();
  const q = QUESTIONS[stepIndex];
  const [direction, setDirection] = useState<1 | -1>(1);
  const [prevStep, setPrevStep] = useState(stepIndex);
  const [textValue, setTextValue] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [flashCells, setFlashCells] = useState<string[]>([]);
  const [flashTick, setFlashTick] = useState(0);
  const [pendingOption, setPendingOption] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (stepIndex !== prevStep) {
      setDirection(stepIndex > prevStep ? 1 : -1);
      if (stepIndex > 0 && stepIndex > prevStep) {
        const prevKey = QUESTIONS[stepIndex - 1].k;
        const prevRef = prevKey === "nome" ? "A1" : SEL_CELL[prevKey];
        setFlashCells([prevRef, "C6", "B8", "B9"]);
        setFlashTick((t) => t + 1);
      } else {
        setFlashCells([]);
      }
      setPrevStep(stepIndex);
    }
  }, [stepIndex, prevStep]);

  useEffect(() => {
    setError("");
    setPendingOption(null);
    if (q.type === "money") {
      setTextValue(answers.salario ? String(answers.salario) : "");
    } else if (q.type === "text") {
      setTextValue(answers.nome || "");
    } else {
      setTextValue("");
    }

    if (q.type && window.matchMedia("(pointer: fine)").matches) {
      const id = window.setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [q.k, q.type, answers.salario, answers.nome]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const chooseOption = (val: number) => {
    if (pendingOption !== null) return;
    setPendingOption(val);
    if (reducedMotion) {
      onAnswer(q.k, val);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      onAnswer(q.k, val);
    }, 200);
  };

  const handleSubmit = () => {
    if (q.type === "money") {
      const numeric = Number(String(textValue).replace(/\D/g, ""));
      if (numeric < 500) {
        setError("Digite o valor que cai na conta por mês, só números. Ex.: 3200");
        return;
      }
      onAnswer("salario", numeric);
    } else if (q.type === "text") {
      onAnswer("nome", textValue.trim() || "Você");
    }
  };

  const progressPct = (stepIndex / QUESTIONS.length) * 100;

  return (
    <section
      id="v-quiz"
      className="min-h-[100svh] vault-surface text-white flex flex-col overflow-hidden"
    >
      <div className="vault-grid-overlay absolute inset-0 pointer-events-none" aria-hidden="true" />

      <header className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-8 h-[60px] sm:h-[72px] flex items-center justify-between gap-3 sm:gap-4">
        <span className="font-sans-wide font-extrabold text-[16px] sm:text-[18px] tracking-tight text-white whitespace-nowrap shrink-0">
          Desafio <b className="text-[#f6c445]">10 Mil</b> 2027
        </span>

        <div
          className="h-2 bg-[#164f3e] rounded-full overflow-hidden flex-1 max-w-[320px] border border-white/10"
          role="progressbar"
          aria-valuenow={stepIndex + 1}
          aria-valuemin={1}
          aria-valuemax={QUESTIONS.length}
        >
          <motion.div
            id="bar"
            className="h-full bg-[#f6c445] rounded-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        <span id="step" className="text-[#b8d4c7] text-[13.5px] sm:text-[14.5px] font-medium tabular-nums whitespace-nowrap shrink-0">
          {stepIndex + 1} de {QUESTIONS.length}
        </span>
      </header>

      <div className="relative z-10 flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-8 pb-8 sm:pb-12 pt-2 lg:pt-0 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start lg:items-center">
        <div className="lg:col-span-6 w-full">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={q.k}
              custom={direction}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, x: direction > 0 ? 32 : -32 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, x: direction > 0 ? -32 : 32 }
              }
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <h3 className="font-display text-[clamp(26px,6.5vw,46px)] leading-[1.06] font-semibold text-white mb-2.5">
                {q.t}
              </h3>
              <p className="text-[#b6d2c5] text-[15px] sm:text-[17px] mb-5 sm:mb-7">{q.h}</p>

              {q.type === "money" && (
                <div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1 flex items-center bg-[#0a3a2c] border-2 border-[#2c6b56] focus-within:border-[#f6c445] rounded-[16px] sm:rounded-[18px] px-4 sm:px-5 min-h-[58px] sm:min-h-[64px] transition-colors">
                      <span className="text-[#a9c8b9] font-bold text-[19px] sm:text-[20px] mr-2 select-none">
                        R$
                      </span>
                      <input
                        ref={inputRef}
                        id="in"
                        type="text"
                        inputMode="numeric"
                        name="salario"
                        autoComplete="off"
                        placeholder="3200"
                        value={textValue}
                        onChange={(e) => {
                          setTextValue(e.target.value.replace(/\D/g, ""));
                          if (error) setError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSubmit();
                        }}
                        aria-label="Salário líquido em reais"
                        className="w-full bg-transparent border-0 text-white font-bold text-[22px] sm:text-[24px] tabular-nums focus:outline-none placeholder:text-white/30"
                      />
                    </div>
                    <button
                      id="go"
                      type="button"
                      onClick={handleSubmit}
                      className="btn-coin group w-full sm:w-auto"
                    >
                      <span>Continuar</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3.5">
                    {(q.chips || []).map((chip) => {
                      const active = Number(textValue) === chip || pendingOption === chip;
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => chooseOption(chip)}
                          className={`min-h-[50px] sm:min-h-[54px] rounded-[14px] sm:rounded-[16px] border-2 px-3.5 sm:px-4 py-2 text-left font-semibold text-[15px] sm:text-[16px] tabular-nums flex items-center justify-between gap-2 cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                            active
                              ? "bg-[#f6c445] text-[#10231c] border-[#f6c445] shadow-md"
                              : "bg-white/[0.03] border-[#2c6b56] text-white hover:border-[#f6c445]/80 hover:bg-white/[0.06]"
                          }`}
                        >
                          <span>{brl(chip)}</span>
                          {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {q.type === "text" && (
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    ref={inputRef}
                    id="in"
                    type="text"
                    name="nome"
                    autoComplete="given-name"
                    placeholder="Seu primeiro nome…"
                    maxLength={30}
                    value={textValue}
                    onChange={(e) => setTextValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSubmit();
                    }}
                    aria-label="Seu nome"
                    className="flex-1 min-h-[58px] sm:min-h-[64px] rounded-[16px] sm:rounded-[18px] border-2 border-[#2c6b56] focus:border-[#f6c445] bg-[#0a3a2c] text-white font-bold text-[22px] sm:text-[24px] px-4 sm:px-5 focus:outline-none placeholder:text-white/35 transition-colors"
                  />
                  <button
                    id="go"
                    type="button"
                    onClick={handleSubmit}
                    className="btn-coin group w-full sm:w-auto"
                  >
                    <span>Ver meu plano</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              )}

              {!q.type && q.o && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.o.map(([label, val]) => {
                    const isSelected =
                      pendingOption === val || (pendingOption === null && answers[q.k] === val);
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => chooseOption(val)}
                        className={`min-h-[68px] rounded-[18px] border-2 px-5 py-3.5 text-left font-semibold text-[17.5px] flex items-center justify-between gap-3 cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                          isSelected
                            ? "bg-[#f6c445] text-[#10231c] border-[#f6c445] shadow-md"
                            : "bg-white/[0.03] border-[#2c6b56] text-white hover:border-[#f6c445]/85 hover:bg-white/[0.06]"
                        }`}
                      >
                        <span>{label}</span>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                            isSelected
                              ? "bg-[#10231c] border-[#10231c] text-[#f6c445]"
                              : "border-white/25 text-transparent"
                          }`}
                          aria-hidden="true"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div
                id="err"
                aria-live="polite"
                className="text-[#f6c445] text-[14.5px] min-h-[24px] mt-3 font-medium"
              >
                {error}
              </div>

              {stepIndex > 0 && (
                <button
                  id="back"
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-2 text-[#cfe3d9] hover:text-white font-semibold text-[15.5px] min-h-[44px] mt-1 bg-transparent border-0 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Voltar</span>
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 w-full"
        >
          <MiniSheet
            id="xl-quiz"
            answers={answers}
            sel={SEL_CELL[q.k]}
            flashCells={flashCells}
            flashTick={flashTick}
          />
        </motion.div>
      </div>
    </section>
  );
}
