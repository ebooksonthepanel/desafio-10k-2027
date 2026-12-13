import { FileSpreadsheet } from "lucide-react";
import { QuizAnswers, brl } from "../types";

interface SheetRow {
  l: string;
  k?: "salario" | "uber" | "delivery" | "cafe" | "meta";
  y?: number;
  tot?: boolean;
  f?: string;
  v?: (d: QuizAnswers) => number;
  pct?: boolean;
}

export const SHEET_ROWS: SheetRow[] = [
  { l: "Salário líquido", k: "salario" },
  { l: "Uber por semana", k: "uber", y: 22 },
  { l: "Delivery por semana", k: "delivery", y: 40 },
  { l: "Lanche por semana", k: "cafe", y: 12 },
  { l: "Vazamento por ano", tot: true },
  { l: "Meta 2027", k: "meta" },
  { l: "Guardar por semana", f: "=B7/52", v: (d) => (d.meta || 0) / 52 },
  { l: "% do salário", f: "=B7/12/B2", v: (d) => (d.meta || 0) / 12 / (d.salario || 1), pct: true },
];

const hasVal = (v: number | string | undefined | null): boolean =>
  v !== undefined && v !== null && v !== "";

const formatCell = (row: SheetRow, val: number): string => {
  if (row.pct) return `${Math.round(val * 100)}%`;
  if (row.k && row.k !== "salario" && row.k !== "meta") return String(val);
  return brl(val);
};

interface MiniSheetProps {
  answers: QuizAnswers;
  sel?: string;
  flashCells?: string[];
  flashTick?: number;
  editable?: boolean;
  onChangeField?: (key: "salario" | "uber" | "delivery" | "cafe" | "meta", val: number) => void;
  ariaLabel?: string;
  id?: string;
}

export function MiniSheet({
  answers,
  sel = "",
  flashCells = [],
  flashTick = 0,
  editable = false,
  onChangeField,
  ariaLabel = "Prévia da sua planilha",
  id,
}: MiniSheetProps) {
  const leak = SHEET_ROWS.filter((r) => r.y).reduce(
    (s, r) => s + (r.k && hasVal(answers[r.k]) ? (Number(answers[r.k]) || 0) * (r.y || 0) * 52 : 0),
    0
  );
  const anyLeak = SHEET_ROWS.some((r) => r.y && r.k && hasVal(answers[r.k]));

  let fx = "";
  for (let n = 0; n < SHEET_ROWS.length; n++) {
    const r = SHEET_ROWS[n];
    const ref = `B${n + 2}`;
    if (ref === sel && r.k) {
      fx = r.y ? `=${ref}*${r.y}*52` : r.l;
      break;
    }
  }
  if (!fx) {
    fx = sel === "A1" ? `Planilha de ${answers.nome || "…"}` : "=SOMA(C3:C5)";
  }

  return (
    <div
      id={id}
      aria-label={ariaLabel}
      className="bg-white text-[#1d2b25] rounded-[14px] overflow-hidden shadow-[0_28px_60px_-18px_rgba(0,0,0,0.45)] border border-black/10 text-[13.5px] leading-[1.3] select-none"
    >
      <div className="flex items-center justify-between gap-2 bg-[#1d6f42] text-white px-3.5 py-2.5 font-bold text-[12.5px]">
        <div className="flex items-center gap-2 min-w-0">
          <FileSpreadsheet className="w-4 h-4 shrink-0 text-[#f6c445]" aria-hidden="true" />
          <span className="truncate">
            Desafio 10 Mil 2027{answers.nome ? ` - ${answers.nome}` : ""}.xlsx
          </span>
        </div>
        {editable && (
          <span className="text-[11px] font-medium text-[#d4efe0] whitespace-nowrap shrink-0">
            Células amarelas editáveis
          </span>
        )}
      </div>

      <div className="flex items-center border-b border-[#d9dedb] bg-[#fafbfa] text-[12.5px]">
        <span className="px-2.5 py-1.5 border-r border-[#d9dedb] text-[#53665d] min-w-[50px] text-center font-mono-data font-medium">
          {sel || "C6"}
        </span>
        <code className="px-2.5 py-1.5 font-mono-data text-[#1d2b25] whitespace-nowrap overflow-hidden text-ellipsis">
          fx {fx}
        </code>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr>
              <th className="w-[28px] sm:w-[34px] bg-[#f1f3f2] text-[#5f6b66] font-semibold text-[11.5px] border border-[#d9dedb] py-1" />
              <th className="bg-[#f1f3f2] text-[#5f6b66] font-semibold text-[11.5px] border border-[#d9dedb] py-1">
                A
              </th>
              <th className="w-[26%] bg-[#f1f3f2] text-[#5f6b66] font-semibold text-[11.5px] border border-[#d9dedb] py-1">
                B
              </th>
              <th className="w-[28%] bg-[#f1f3f2] text-[#5f6b66] font-semibold text-[11.5px] border border-[#d9dedb] py-1">
                C (por ano)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th className="bg-[#f1f3f2] text-[#5f6b66] font-semibold text-[11.5px] border border-[#d9dedb] py-1">
                1
              </th>
              <td
                colSpan={3}
                className="border border-[#e3e7e5] px-2.5 h-[34px] font-bold bg-[#e8f3ee] text-[#0f4c3a] truncate"
                style={
                  sel === "A1"
                    ? { outline: "2px solid #1d6f42", outlineOffset: "-2px" }
                    : undefined
                }
              >
                Planilha de {answers.nome || "…"}
              </td>
            </tr>

            {SHEET_ROWS.map((r, n) => {
              const rowNum = n + 2;
              const bRef = `B${rowNum}`;
              const cRef = `C${rowNum}`;
              const isSelected = bRef === sel;
              const flashB = flashCells.includes(bRef);
              const flashC = flashCells.includes(cRef);

              let bContent: React.ReactNode = "";
              if (r.k) {
                if (editable) {
                  const key = r.k;
                  const rawVal = hasVal(answers[key]) ? String(answers[key]) : "";
                  bContent = (
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label={r.l}
                      value={rawVal}
                      onChange={(e) => {
                        const num = Number(e.target.value.replace(/\D/g, "")) || 0;
                        onChangeField?.(key, num);
                      }}
                      className="w-full h-[32px] bg-transparent border-0 text-right font-mono-data text-[#0033b3] font-semibold focus:outline-none tabular-nums"
                    />
                  );
                } else if (hasVal(answers[r.k])) {
                  bContent = formatCell(r, Number(answers[r.k]));
                }
              } else if (!r.tot && r.v && hasVal(answers.meta) && hasVal(answers.salario)) {
                bContent = formatCell(r, r.v(answers));
              }

              let cContent = "";
              if (r.k && r.y && hasVal(answers[r.k])) {
                cContent = brl((Number(answers[r.k]) || 0) * r.y * 52);
              } else if (r.tot && anyLeak) {
                cContent = brl(leak);
              }

              const bBg =
                editable && r.k
                  ? "bg-[#fff9db]"
                  : r.f
                    ? "bg-[#fff8dc] font-extrabold text-[#0f4c3a]"
                    : isSelected
                      ? "bg-[#eef8f2]"
                      : "";

              return (
                <tr key={r.l}>
                  <th className="bg-[#f1f3f2] text-[#5f6b66] font-semibold text-[11.5px] border border-[#d9dedb] py-1">
                    {rowNum}
                  </th>
                  <td className="border border-[#e3e7e5] px-2 h-[34px] font-semibold text-[#1d2b25] leading-tight sm:whitespace-nowrap sm:truncate">
                    {r.l}
                  </td>
                  <td
                    key={flashB ? `${bRef}-${flashTick}` : bRef}
                    data-ref={bRef}
                    className={`border border-[#e3e7e5] px-2 h-[34px] text-right tabular-nums transition-colors duration-200 ${bBg} ${
                      flashB ? "xl-cell-flash" : ""
                    }`}
                    style={
                      isSelected
                        ? { outline: "2px solid #1d6f42", outlineOffset: "-2px" }
                        : undefined
                    }
                  >
                    {bContent}
                  </td>
                  <td
                    key={flashC ? `${cRef}-${flashTick}` : cRef}
                    data-ref={cRef}
                    className={`border border-[#e3e7e5] px-2 h-[34px] text-right tabular-nums ${
                      r.tot ? "bg-[#fff8dc] font-extrabold text-[#0f4c3a]" : ""
                    } ${flashC ? "xl-cell-flash" : ""}`}
                  >
                    {cContent}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-0.5 bg-[#f1f3f2] border-t border-[#d9dedb] text-[12px] px-2 overflow-x-auto">
        <span className="px-2.5 sm:px-3 py-1.5 bg-white text-[#1d6f42] font-bold border-b-2 border-[#1d6f42] whitespace-nowrap shrink-0">
          Meu Plano
        </span>
        <span className="px-2.5 sm:px-3 py-1.5 text-[#5f6b66] whitespace-nowrap shrink-0">
          Despesas
        </span>
        <span className="px-2.5 sm:px-3 py-1.5 text-[#5f6b66] whitespace-nowrap shrink-0">
          Vazamentos
        </span>
        <span className="hidden sm:inline px-3 py-1.5 text-[#5f6b66] whitespace-nowrap shrink-0">
          52 Semanas
        </span>
      </div>
    </div>
  );
}
