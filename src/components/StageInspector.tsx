import {
  ArrowRight,
  Clock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  P2PStage,
  PROFILES,
  ProfileId,
  RACI_LEGEND,
} from '../data/p2pData';

interface StageInspectorProps {
  stage: P2PStage;
  selectedProfile: ProfileId;
  onPrevStage: () => void;
  onNextStage: () => void;
  onOpenRaci: () => void;
}

export function StageInspector({
  stage,
  selectedProfile,
  onPrevStage,
  onNextStage,
  onOpenRaci,
}: StageInspectorProps) {
  const activeProfileObj = PROFILES.find((p) => p.id === selectedProfile);
  const profileRole =
    selectedProfile !== 'todos' ? stage.raci[selectedProfile] : null;
  const profileAction =
    selectedProfile !== 'todos' ? stage.profileActions[selectedProfile] : null;

  return (
    <section
      aria-label={`Detalhes da etapa ${stage.code}`}
      className="rounded-xl border border-[#D7E0E4] bg-white overflow-hidden"
    >
      {/* Clean Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 px-6 py-5 border-b border-[#E5ECEF]">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A606A]">
            <span className="font-mono font-semibold text-[#0F3D4C] tabular-nums">
              Etapa {stage.code} de 08
            </span>
            <span aria-hidden="true">·</span>
            <span>{stage.macroPhase}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#647B86]">{stage.documentSample}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#14262E]">
            {stage.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#4A606A] max-w-[70ch]">
            {stage.summary}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrevStage}
            disabled={stage.id === 1}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-[#D7E0E4] text-[#14262E] hover:bg-[#F4F7F8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={onNextStage}
            disabled={stage.id === 8}
            className="px-3 py-2 text-xs font-medium rounded-lg bg-[#0F3D4C] text-white hover:bg-[#0B2E3A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Próxima etapa
          </button>
        </div>
      </div>

      {/* Body Grid */}
      <div className="p-6 space-y-6">
        {/* Responsável & SLA row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-[#E5ECEF]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#647B86]">
              <UserCheck className="w-3.5 h-3.5 text-[#0F3D4C]" aria-hidden="true" />
              <span>Responsável principal</span>
            </div>
            <div className="text-base font-semibold text-[#14262E]">
              {stage.ownerLabel}
            </div>
            <div className="text-xs text-[#4A606A]">
              Área de apoio: {stage.supportArea}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#647B86]">
              <Clock className="w-3.5 h-3.5 text-[#0F3D4C]" aria-hidden="true" />
              <span>SLA operacional</span>
            </div>
            <div className="text-base font-semibold text-[#0F3D4C] font-mono tabular-nums">
              {stage.slaLabel}
            </div>
            <div className="text-xs text-[#4A606A]">
              {stage.slaDetail}
            </div>
          </div>
        </div>

        {/* Dynamic Selected Profile Context */}
        {selectedProfile !== 'todos' && activeProfileObj && profileRole && profileAction && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-lg bg-[#F4F7F8] border border-[#DCE5E9]">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#0F3D4C]">
                  Perfil: {activeProfileObj.label}
                </span>
                <span aria-hidden="true" className="text-[#9EB0B8]">·</span>
                <span className="font-mono font-medium text-[#14262E]">
                  {profileRole} — {RACI_LEGEND[profileRole].label}
                </span>
              </div>
              <p className="text-sm text-[#4A606A]">{profileAction}</p>
            </div>
            <button
              type="button"
              onClick={onOpenRaci}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D4C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver matriz RACI
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Entradas & Saídas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-[#14262E] mb-3">
              Entradas obrigatórias
            </h3>
            <ul className="divide-y divide-[#EEF2F4]">
              {stage.inputs.map((item) => (
                <li
                  key={item}
                  className="py-2.5 text-sm text-[#4A606A] leading-snug first:pt-0 last:pb-0 flex items-start gap-2.5"
                >
                  <span className="font-mono text-[#0F3D4C] text-xs mt-0.5 select-none">→</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#14262E] mb-3">
              Saídas e entregáveis
            </h3>
            <ul className="divide-y divide-[#EEF2F4]">
              {stage.outputs.map((item) => (
                <li
                  key={item}
                  className="py-2.5 text-sm text-[#4A606A] leading-snug first:pt-0 last:pb-0 flex items-start gap-2.5"
                >
                  <span className="font-mono text-[#0F3D4C] text-xs mt-0.5 select-none">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Regra de Governança (single flat surface tint, no thick left bar) */}
        <div className="rounded-lg bg-[#E8F0F2] border border-[#C6D8DF] p-5">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <ShieldCheck className="w-4 h-4 text-[#0F3D4C] shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#0F3D4C]">
              Regra de governança
            </h3>
            <span aria-hidden="true" className="text-[#8DA6B1]">·</span>
            <span className="text-xs font-medium text-[#0F3D4C]/85">
              {stage.governance.principle}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[#14262E] max-w-[78ch]">
            {stage.governance.rule}
          </p>
          <p className="mt-2.5 text-xs text-[#4A606A]">
            <span className="font-semibold text-[#0F3D4C]">Ponto de controle:</span>{' '}
            {stage.governance.controlPoint}
          </p>
        </div>
      </div>
    </section>
  );
}
