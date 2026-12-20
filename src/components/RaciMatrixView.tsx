import { ArrowUpRight } from 'lucide-react';
import {
  P2PStage,
  PROFILES,
  ProfileId,
  RACI_LEGEND,
  RaciRole,
} from '../data/p2pData';

interface RaciMatrixViewProps {
  stages: P2PStage[];
  selectedProfile: ProfileId;
  onSelectProfile: (profile: ProfileId) => void;
  onJumpToStage: (stageId: number) => void;
}

const ROLE_COLUMNS = PROFILES.filter(
  (p): p is typeof p & { id: Exclude<ProfileId, 'todos'> } => p.id !== 'todos'
);

const RACI_STYLES: Record<RaciRole, string> = {
  R: 'bg-[#0F3D4C] text-white font-semibold',
  A: 'bg-[#C2593F] text-white font-semibold',
  C: 'bg-[#E8F0F2] text-[#0F3D4C] font-medium',
  I: 'text-[#647B86] font-normal',
};

export function RaciMatrixView({
  stages,
  selectedProfile,
  onSelectProfile,
  onJumpToStage,
}: RaciMatrixViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14262E]">
            Matriz RACI do Ciclo Procure-to-Pay
          </h1>
          <p className="text-sm text-[#4A606A] leading-relaxed">
            Distribuição formal de responsabilidade, aprovação e segregação de funções entre os 7 perfis corporativos nas 8 etapas do processo.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#4A606A]">
          {(['R', 'A', 'C', 'I'] as RaciRole[]).map((code) => (
            <span key={code} className="inline-flex items-center gap-1.5">
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded font-mono text-[11px] ${RACI_STYLES[code]}`}
              >
                {code}
              </span>
              <span>{RACI_LEGEND[code].label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Matrix Table */}
      <div className="rounded-xl border border-[#D7E0E4] bg-white overflow-hidden">
        <div className="overflow-x-auto p2p-scroll">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAFBFB] border-b border-[#D7E0E4]">
                <th className="py-3.5 px-5 text-left text-xs font-semibold text-[#4A606A] w-[260px]">
                  Etapa do ciclo
                </th>
                {ROLE_COLUMNS.map((col) => {
                  const isHighlighted = selectedProfile === col.id;
                  return (
                    <th key={col.id} className="py-3 px-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectProfile(isHighlighted ? 'todos' : col.id)
                        }
                        className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          isHighlighted
                            ? 'bg-[#0F3D4C] text-white'
                            : 'text-[#14262E] hover:bg-[#ECF1F3]'
                        }`}
                      >
                        {col.shortLabel}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F4]">
              {stages.map((stage) => (
                <tr
                  key={stage.id}
                  className="hover:bg-[#F8FAFB] transition-colors"
                >
                  <td className="py-3.5 px-5">
                    <button
                      type="button"
                      onClick={() => onJumpToStage(stage.id)}
                      className="group flex items-center justify-between gap-2 w-full text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#0F3D4C] tabular-nums">
                            {stage.code}
                          </span>
                          <span className="font-semibold text-[#14262E] group-hover:text-[#0F3D4C] truncate">
                            {stage.shortTitle}
                          </span>
                        </div>
                        <div className="text-xs text-[#647B86] mt-0.5 tabular-nums">
                          SLA: {stage.slaLabel}
                        </div>
                      </div>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-[#8DA6B1] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  </td>
                  {ROLE_COLUMNS.map((col) => {
                    const role = stage.raci[col.id];
                    const isColActive =
                      selectedProfile === 'todos' || selectedProfile === col.id;
                    return (
                      <td
                        key={col.id}
                        className={`py-3 px-2 text-center transition-opacity ${
                          isColActive ? 'opacity-100' : 'opacity-30'
                        }`}
                      >
                        <span
                          title={`${col.label}: ${RACI_LEGEND[role].label} — ${RACI_LEGEND[role].description}`}
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-mono text-xs ${RACI_STYLES[role]}`}
                        >
                          {role}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role quick summary note */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {ROLE_COLUMNS.slice(0, 4).map((role) => {
          const directStages = stages.filter(
            (s) => s.raci[role.id] === 'R' || s.raci[role.id] === 'A'
          );
          return (
            <div
              key={role.id}
              className="rounded-xl border border-[#DCE5E9] bg-white p-4 space-y-1.5"
            >
              <div className="text-xs text-[#647B86]">{role.department}</div>
              <div className="text-sm font-semibold text-[#14262E]">
                {role.label}
              </div>
              <div className="text-xs text-[#4A606A] font-mono tabular-nums">
                {directStages.length} etapas diretas (R/A)
              </div>
              <div className="text-xs text-[#647B86] pt-1">
                KPI: <span className="text-[#14262E] font-medium">{role.primaryKpi}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
