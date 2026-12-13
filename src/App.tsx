import { useCallback, useState } from "react";
import { CalcView } from "./components/CalcView";
import { IntroView } from "./components/IntroView";
import { OfferView } from "./components/OfferView";
import { QuizView } from "./components/QuizView";
import { Modelo,
  QUESTIONS,
  QuizAnswers,
  QuizKey,
  loadAnswers,
  newId,
  saveAnswers,
} from "./types";

type Screen = "intro" | "quiz" | "calc" | "offer";

export default function App() {
  const [answers, setAnswers] = useState<QuizAnswers>(() => loadAnswers());
  const [screen, setScreen] = useState<Screen>(() => {
    const saved = loadAnswers();
    return saved.done && saved.salario && saved.meta ? "offer" : "intro";
  });
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [justCompleted, setJustCompleted] = useState<boolean>(false);

  const goScreen = useCallback((next: Screen) => {
    setScreen(next);
    window.scrollTo(0, 0);
  }, []);

  const handleStart = useCallback(() => {
    setStepIndex(0);
    goScreen("quiz");
  }, [goScreen]);

  const handleAnswer = useCallback(
    (key: QuizKey, value: number | string) => {
      setAnswers((prev) => {
        const next: QuizAnswers = { ...prev, [key]: value };
        if (key === "meta") {
          delete next.metaOrig;
        }
        saveAnswers(next);
        return next;
      });

      if (stepIndex + 1 < QUESTIONS.length) {
        setStepIndex((idx) => idx + 1);
      } else {
        goScreen("calc");
      }
    },
    [stepIndex, goScreen]
  );

  const handleBack = useCallback(() => {
    setStepIndex((idx) => Math.max(0, idx - 1));
  }, []);

  const handleCalcDone = useCallback(() => {
    setAnswers((prev) => {
      const next: QuizAnswers = {
        ...prev,
        cid: prev.cid || newId(),
        done: 1,
      };
      saveAnswers(next);
      return next;
    });
    setJustCompleted(true);
    goScreen("offer");
  }, [goScreen]);

  const handleUpdateField = useCallback(
    (key: "salario" | "uber" | "delivery" | "cafe" | "meta", val: number) => {
      setAnswers((prev) => {
        const next: QuizAnswers = { ...prev, [key]: val };
        saveAnswers(next);
        return next;
      });
    },
    []
  );

  const handleApplyLive = useCallback(() => {
    setAnswers((prev) => {
      if ((prev.salario || 0) >= 500 && (prev.meta || 0) > 0) {
        const next: QuizAnswers = { ...prev };
        delete next.metaOrig;
        saveAnswers(next);
        return next;
      }
      return prev;
    });
  }, []);

  const handleUseSafeGoal = useCallback((safeGoal: number) => {
    setAnswers((prev) => {
      const next: QuizAnswers = {
        ...prev,
        metaOrig: prev.meta,
        meta: safeGoal,
      };
      saveAnswers(next);
      return next;
    });
  }, []);

  const handleSetModelo = useCallback((modelo: Modelo) => {
    setAnswers((prev) => {
      const next: QuizAnswers = { ...prev, modelo };
      saveAnswers(next);
      return next;
    });
  }, []);

  const handleUndoSafeGoal = useCallback(() => {
    setAnswers((prev) => {
      if (!prev.metaOrig) return prev;
      const next: QuizAnswers = {
        ...prev,
        meta: prev.metaOrig,
      };
      delete next.metaOrig;
      saveAnswers(next);
      return next;
    });
  }, []);

  const handleRedo = useCallback(() => {
    setJustCompleted(false);
    setStepIndex(0);
    goScreen("quiz");
  }, [goScreen]);

  const handleCelebrationEnd = useCallback(() => {
    setJustCompleted(false);
  }, []);

  if (screen === "intro") {
    return <IntroView onStart={handleStart} />;
  }

  if (screen === "quiz") {
    return (
      <QuizView
        stepIndex={stepIndex}
        answers={answers}
        onAnswer={handleAnswer}
        onBack={handleBack}
      />
    );
  }

  if (screen === "calc") {
    return <CalcView onDone={handleCalcDone} />;
  }

  return (
    <OfferView
      answers={answers}
      onUpdateField={handleUpdateField}
      onApplyLive={handleApplyLive}
      onUseSafeGoal={handleUseSafeGoal}
      onUndoSafeGoal={handleUndoSafeGoal}
      onSetModelo={handleSetModelo}
      onRedo={handleRedo}
      celebrate={justCompleted}
      onCelebrationEnd={handleCelebrationEnd}
    />
  );
}
