import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { GOVERNANCE_PILLARS, P2PStage } from '../data/p2pData';

interface GovernanceSlaViewProps {
  stages: P2PStage[];
  onJumpToStage: (stageId: number) => void;
  onSimulateException: () => void;
}

export function GovernanceSlaView({
  stages,
  onJumpToStage,
  onSimulateException,
}: GovernanceSlaViewProps) {
  const maxSlaHours = Math.max(...stages.map((s) => s.slaHours));
  const totalEstimatedHours = stages.reduce((acc, s) => acc + s.slaHours, 0);
  const totalBusinessDays = Math.round((totalEstimatedHours / 8) * 10) / 10;

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14262E]">
            Regras de Governança e SLAs
          </h1>
          <p className="text-sm text-[#4A606A] leading-relaxed">
            Parâmetros de tempo operacional de referência e pilares de controle interno que blindam o ciclo contra compras fora de política e desvios financeiros.
          </p>
        </div>

        <button
          type="button"
          onClick={onSimulateException}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#C2593F] text-white hover:bg-[#A94B34] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Simular exceção no fluxo
        </button>
      </div>

      {/* SLA Distribution */}
      <section className="rounded-xl border border-[#D7E0E4] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#E5ECEF] bg-[#FAFBFB]">
          <div>
            <h2 className="text-base font-semibold text-[#14262E]">
              Distribuição de SLA por etapa (base tática nominal)
            </h2>
            <p className="text-xs text-[#647B86] mt-0.5">
              Referência operacional considerando 8h úteis por dia. Exceções de 3-Way Match adicionam até 48h úteis.
            </p>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[#647B86]">Lead time estimado (sem exceção)</div>
            <div className="font-mono text-lg font-bold text-[#0F3D4C] tabular-nums">
              {totalEstimatedHours}h úteis · ~{totalBusinessDays} dias
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#EEF2F4]">
          {stages.map((stage) => {
            const pct = Math.max(8, Math.round((stage.slaHours / maxSlaHours) * 100));
            const isCriticalControl = stage.id === 6 || stage.id === 7;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onJumpToStage(stage.id)}
                className="group w-full grid grid-cols-1 md:grid-cols-12 items-center gap-3 md:gap-5 px-6 py-4 text-left hover:bg-[#F8FAFB] transition-colors cursor-pointer"
              >
                <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#0F3D4C] tabular-nums shrink-0">
                    {stage.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#14262E] group-hover:text-[#0F3D4C] truncate flex items-center gap-1.5">
                      <span>{stage.shortTitle}</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-[#8DA6B1] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="text-xs text-[#647B86] truncate">
                      {stage.ownerLabel}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-5">
                  <div className="h-3 w-full rounded-md bg-[#ECF1F3] overflow-hidden">
                    <div
                      className={`h-full rounded-md transition-all ${
                        isCriticalControl ? 'bg-[#C2593F]' : 'bg-[#0F3D4C]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-[#647B86] mt-1 truncate">
                    {stage.governance.principle}
                  </div>
                </div>

                <div className="md:col-span-3 md:text-right">
                  <div className="font-mono text-sm font-semibold text-[#14262E] tabular-nums">
                    {stage.slaLabel}
                  </div>
                  <div className="text-[11px] text-[#647B86] tabular-nums">
                    Ref.: {stage.slaHours}h úteis
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5 Governance Pillars */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#14262E]">
          Pilares de controle interno
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GOVERNANCE_PILLARS.map((pillar) => (
            <div
              key={pillar.code}
              className="rounded-xl border border-[#D7E0E4] bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#0F3D4C]">
                    {pillar.code}
                  </span>
                  <span className="text-[#647B86]">{pillar.stages}</span>
                </div>
                <h3 className="text-base font-semibold text-[#14262E]">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4A606A]">
                  {pillar.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#0F3D4C]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Controle obrigatório</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
