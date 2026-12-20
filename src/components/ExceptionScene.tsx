import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import {
  EXCEPTION_SCENARIOS,
  ExceptionScenario,
} from '../data/p2pData';

interface ExceptionSceneProps {
  scenario: ExceptionScenario;
  status: 'blocked' | 'resolving' | 'resolved';
  resolutionStepIndex: number; // 0..4
  onChangeScenario: (id: ExceptionScenario['id']) => void;
  onAdvanceResolution: () => void;
  onResetException: () => void;
  onExitException: () => void;
}

export function ExceptionScene({
  scenario,
  status,
  resolutionStepIndex,
  onChangeScenario,
  onAdvanceResolution,
  onResetException,
  onExitException,
}: ExceptionSceneProps) {
  const isResolved = status === 'resolved';

  return (
    <section
      id="cena-excecao"
      aria-label="Cena de exceção e bloqueio de governança"
      className={`rounded-xl border-2 overflow-hidden transition-colors ${
        isResolved
          ? 'border-[#0F3D4C] bg-white'
          : 'border-[#C2593F] bg-white'
      }`}
    >
      {/* Top Scenario Switcher Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b ${
          isResolved
            ? 'bg-[#E8F0F2] border-[#C6D8DF]'
            : 'bg-[#F9ECE8] border-[#E6BEB3]'
        }`}
      >
        <div className="flex items-start gap-3">
          {isResolved ? (
            <CheckCircle2 className="w-5 h-5 text-[#0F3D4C] shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-[#C2593F] shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`font-semibold ${
                  isResolved ? 'text-[#0F3D4C]' : 'text-[#973D26]'
                }`}
              >
                {isResolved
                  ? 'Exceção saneada · Fluxo liberado'
                  : scenario.badgeText}
              </span>
              <span aria-hidden="true" className="text-[#9E7F76]">·</span>
              <span className="font-mono font-medium text-[#14262E]">
                {scenario.holdCode}
              </span>
              <span aria-hidden="true" className="text-[#9E7F76]">·</span>
              <span className="text-[#4A606A]">
                Etapa 0{scenario.triggerStageId}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#14262E] mt-0.5">
              {scenario.headline}
            </h2>
          </div>
        </div>

        {/* Scenario Segmented Selector */}
        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white/80 border border-[#D7E0E4]"
          role="tablist"
          aria-label="Selecionar cenário de exceção"
        >
          {EXCEPTION_SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeScenario(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C2593F] text-white'
                    : 'text-[#4A606A] hover:text-[#14262E] hover:bg-[#F4F7F8]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6 space-y-6">
        {/* Context Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6 border-b border-[#E5ECEF]">
          <div className="lg:col-span-8 space-y-2">
            <p className="text-sm leading-relaxed text-[#4A606A] max-w-[72ch]">
              {isResolved ? scenario.clearedSummary : scenario.description}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4A606A] pt-1">
              <span>
                <strong className="font-semibold text-[#14262E]">Fornecedor:</strong>{' '}
                {scenario.supplierName}
              </span>
              <span aria-hidden="true" className="text-[#C2CED4]">·</span>
              <span className="font-mono">
                {scenario.referenceDoc}
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-center lg:items-end space-y-1">
            <span className="text-xs font-medium text-[#647B86]">
              Valor retido em bloqueio
            </span>
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                isResolved ? 'text-[#0F3D4C] line-through opacity-70' : 'text-[#C2593F]'
              }`}
            >
              {scenario.financialExposure}
            </span>
            <span className="text-xs text-[#4A606A] lg:text-right">
              {scenario.policyBreached}
            </span>
          </div>
        </div>

        {/* Comparison Table: PO x GR x Nota Fiscal */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#14262E]">
              Evidência documental — comparativo PO × GR × Nota Fiscal
            </h3>
            <span className="text-xs text-[#647B86]">
              Linhas sinalizadas excedem a tolerância parametrizada no ERP
            </span>
          </div>

          <div className="overflow-x-auto p2p-scroll rounded-lg border border-[#DCE5E9]">
            <table className="w-full min-w-[600px] text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F4F7F8] border-b border-[#DCE5E9] text-xs font-semibold text-[#4A606A]">
                  <th className="py-2.5 px-4">Parâmetro</th>
                  <th className="py-2.5 px-4 text-right">Pedido (PO)</th>
                  <th className="py-2.5 px-4 text-right">Recebimento (GR/SES)</th>
                  <th className="py-2.5 px-4 text-right">Nota Fiscal (NF-e)</th>
                  <th className="py-2.5 px-4 text-right">Desvio apurado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F4]">
                {scenario.comparisonRows.map((row) => (
                  <tr
                    key={row.field}
                    className={
                      row.isDivergent && !isResolved
                        ? 'bg-[#FDF6F4]'
                        : 'bg-white'
                    }
                  >
                    <td className="py-3 px-4 font-medium text-[#14262E]">
                      {row.field}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4A606A]">
                      {row.poValue}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4A606A]">
                      {row.grValue}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums ${
                        row.isDivergent && !isResolved
                          ? 'font-semibold text-[#973D26]'
                          : 'text-[#14262E]'
                      }`}
                    >
                      {row.invoiceValue}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {row.isDivergent && !isResolved ? (
                        <span className="inline-flex items-center justify-end gap-1 font-semibold text-[#973D26]">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {row.variance}
                        </span>
                      ) : isResolved && row.isDivergent ? (
                        <span className="inline-flex items-center justify-end gap-1 font-medium text-[#0F3D4C]">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Regularizado
                        </span>
                      ) : (
                        <span className="text-[#4A606A]">{row.variance}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4-Step Resolution Workflow */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[#14262E]">
              Trilha de tratamento e desbloqueio
            </h3>
            <span className="font-mono text-xs text-[#4A606A] tabular-nums">
              {Math.min(4, resolutionStepIndex)} de 4 concluídos
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {scenario.resolutionSteps.map((step, idx) => {
              const stepNum = idx + 1;
              const isDone = resolutionStepIndex >= stepNum;
              const isCurrent =
                resolutionStepIndex === idx && !isResolved;

              return (
                <div
                  key={step.step}
                  className={`rounded-lg border p-4 transition-colors ${
                    isDone
                      ? 'bg-[#E8F0F2] border-[#B8CDD4]'
                      : isCurrent
                      ? 'bg-[#FDF4F2] border-[#C2593F]'
                      : 'bg-[#FAFBFB] border-[#E1E8EC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isDone
                          ? 'text-[#0F3D4C]'
                          : isCurrent
                          ? 'text-[#973D26]'
                          : 'text-[#647B86]'
                      }`}
                    >
                      Passo 0{step.step}
                    </span>
                    <span className="text-[11px] text-[#4A606A] font-mono tabular-nums">
                      {step.sla}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[#14262E] leading-snug">
                    {step.title}
                  </div>
                  <div className="text-xs font-medium text-[#0F3D4C] mt-1">
                    {step.owner}
                  </div>
                  <p className="text-xs text-[#4A606A] leading-relaxed mt-2">
                    {step.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5ECEF]">
          <button
            type="button"
            onClick={onExitException}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-[#D7E0E4] text-[#4A606A] hover:text-[#14262E] hover:bg-[#F4F7F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Voltar ao fluxo nominal
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {resolutionStepIndex > 0 && (
              <button
                type="button"
                onClick={onResetException}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#D7E0E4] text-[#14262E] hover:bg-[#F4F7F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reiniciar exceção
              </button>
            )}

            {!isResolved ? (
              <button
                type="button"
                onClick={onAdvanceResolution}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#C2593F] text-white hover:bg-[#A94B34] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {resolutionStepIndex === 3
                  ? 'Concluir e retomar fluxo'
                  : `Avançar passo 0${resolutionStepIndex + 1}`}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onExitException}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0F3D4C] text-white hover:bg-[#0B2E3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Acompanhar liquidação (Etapa 08)
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
