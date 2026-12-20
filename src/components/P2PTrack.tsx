import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  PackageCheck,
  Receipt,
  Scale,
  ShieldCheck,
  ShoppingCart,
  Wallet,
} from 'lucide-react';
import {
  ExceptionScenario,
  P2PStage,
  ProfileId,
  RACI_LEGEND,
} from '../data/p2pData';

interface P2PTrackProps {
  stages: P2PStage[];
  activeStageId: number;
  selectedStageId: number;
  selectedProfile: ProfileId;
  isPlaying: boolean;
  stepProgress: number; // 0 to 1 progress within current step dwell
  isExceptionMode: boolean;
  exceptionScenario: ExceptionScenario;
  exceptionStatus: 'blocked' | 'resolving' | 'resolved';
  resolutionStepIndex: number; // 0..4
  onSelectStage: (stageId: number) => void;
  onFocusException: () => void;
}

const VIEW_W = 1120;
const VIEW_H = 468;

const NODE_W = 216;
const NODE_H = 116;

// Serpentine coordinates: 01->02->03->04 across top, down to 05->06->07->08 right-to-left
const STAGE_CENTERS: Record<number, { cx: number; cy: number }> = {
  1: { cx: 140, cy: 96 },
  2: { cx: 420, cy: 96 },
  3: { cx: 700, cy: 96 },
  4: { cx: 980, cy: 96 },
  5: { cx: 980, cy: 268 },
  6: { cx: 700, cy: 268 },
  7: { cx: 420, cy: 268 },
  8: { cx: 140, cy: 268 },
};

const HOLD_W = 318;
const HOLD_H = 74;

const STAGE_ICONS: Record<number, typeof FileText> = {
  1: FileText,
  2: ShieldCheck,
  3: ShoppingCart,
  4: FileCheck2,
  5: PackageCheck,
  6: Receipt,
  7: Scale,
  8: Wallet,
};

function getConnectorSegment(fromId: number, toId: number) {
  const a = STAGE_CENTERS[fromId];
  const b = STAGE_CENTERS[toId];

  if (fromId === 4 && toId === 5) {
    // Straight down connector
    return {
      d: `M ${a.cx} ${a.cy + NODE_H / 2} L ${b.cx} ${b.cy - NODE_H / 2}`,
      x1: a.cx,
      y1: a.cy + NODE_H / 2,
      x2: b.cx,
      y2: b.cy - NODE_H / 2,
    };
  }
  if (fromId < 4) {
    // Left to right
    return {
      d: `M ${a.cx + NODE_W / 2} ${a.cy} L ${b.cx - NODE_W / 2} ${b.cy}`,
      x1: a.cx + NODE_W / 2,
      y1: a.cy,
      x2: b.cx - NODE_W / 2,
      y2: b.cy,
    };
  }
  // Right to left on bottom row
  return {
    d: `M ${a.cx - NODE_W / 2} ${a.cy} L ${b.cx + NODE_W / 2} ${b.cy}`,
    x1: a.cx - NODE_W / 2,
    y1: a.cy,
    x2: b.cx + NODE_W / 2,
    y2: b.cy,
  };
}

function getPacketPosition(
  activeStageId: number,
  stepProgress: number,
  isExceptionMode: boolean,
  exceptionScenario: ExceptionScenario,
  exceptionStatus: 'blocked' | 'resolving' | 'resolved'
) {
  const triggerId = exceptionScenario.triggerStageId;
  const holdCenter = {
    cx: STAGE_CENTERS[triggerId].cx,
    cy: 414,
  };

  if (isExceptionMode && activeStageId === triggerId) {
    if (exceptionStatus === 'resolved') {
      // Smoothly move along exact orthogonal L-shaped return path
      const returnStage = STAGE_CENTERS[exceptionScenario.returnStageId];
      const startX = holdCenter.cx - HOLD_W / 2;
      const cornerX = returnStage.cx;
      const cornerY = holdCenter.cy;
      const endY = returnStage.cy + NODE_H / 2;
      const horizLen = Math.abs(startX - cornerX);
      const vertLen = Math.abs(cornerY - endY);
      const totalLen = horizLen + vertLen;
      const t = Math.min(1, Math.max(0, stepProgress));
      const dist = t * totalLen;
      if (dist <= horizLen) {
        return {
          x: startX - dist,
          y: cornerY,
          isAlert: false,
        };
      }
      return {
        x: cornerX,
        y: cornerY - (dist - horizLen),
        isAlert: false,
      };
    }
    // Parked at the exception hold node
    return {
      x: holdCenter.cx,
      y: holdCenter.cy - HOLD_H / 2,
      isAlert: true,
    };
  }

  // Normal progression packet between active stage edge and next stage
  if (activeStageId < 8) {
    const seg = getConnectorSegment(activeStageId, activeStageId + 1);
    const travelT = Math.min(1, Math.max(0, (stepProgress - 0.12) / 0.78));
    // Smooth cubic ease
    const eased = travelT < 0.5 ? 2 * travelT * travelT : 1 - Math.pow(-2 * travelT + 2, 2) / 2;
    return {
      x: seg.x1 + (seg.x2 - seg.x1) * eased,
      y: seg.y1 + (seg.y2 - seg.y1) * eased,
      isAlert: false,
    };
  }

  const last = STAGE_CENTERS[8];
  return {
    x: last.cx,
    y: last.cy + NODE_H / 2,
    isAlert: false,
  };
}

export function P2PTrack({
  stages,
  activeStageId,
  selectedStageId,
  selectedProfile,
  isPlaying,
  stepProgress,
  isExceptionMode,
  exceptionScenario,
  exceptionStatus,
  resolutionStepIndex,
  onSelectStage,
  onFocusException,
}: P2PTrackProps) {
  const triggerId = exceptionScenario.triggerStageId;
  const returnId = exceptionScenario.returnStageId;
  const triggerCenter = STAGE_CENTERS[triggerId];
  const returnCenter = STAGE_CENTERS[returnId];
  const holdCenter = { cx: triggerCenter.cx, cy: 414 };

  const packet = getPacketPosition(
    activeStageId,
    stepProgress,
    isExceptionMode,
    exceptionScenario,
    exceptionStatus
  );

  // Diversion SVG paths for the exception scenario
  const diversionPath = `M ${triggerCenter.cx} ${triggerCenter.cy + NODE_H / 2} L ${holdCenter.cx} ${holdCenter.cy - HOLD_H / 2}`;
  const returnPath = `M ${holdCenter.cx - HOLD_W / 2} ${holdCenter.cy} L ${returnCenter.cx} ${holdCenter.cy} L ${returnCenter.cx} ${returnCenter.cy + NODE_H / 2}`;

  const getRoleEmphasis = (stage: P2PStage) => {
    if (selectedProfile === 'todos') {
      return { role: null as null | 'R' | 'A' | 'C' | 'I', isMuted: false, isPrimaryRole: false };
    }
    const role = stage.raci[selectedProfile];
    return {
      role,
      isMuted: role === 'I',
      isPrimaryRole: role === 'R' || role === 'A',
    };
  };

  return (
    <div className="rounded-xl border border-[#D7E0E4] bg-white overflow-hidden">
      {/* Subtle Top Legend Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#E5ECEF] bg-[#FAFBFB]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4A606A]">
          <span className="font-semibold text-[#0F3D4C]">
            Fluxo Procure-to-Pay (8 etapas)
          </span>
          <span aria-hidden="true" className="text-[#C2CED4]">·</span>
          <span>
            {isExceptionMode
              ? `Desvio ativo na etapa 0${triggerId} (${exceptionScenario.holdCode})`
              : 'Clique em qualquer etapa para inspecionar governança e SLA'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#4A606A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-4 rounded-sm bg-[#0F3D4C]" />
            Fluxo nominal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-4 rounded-sm bg-[#C2593F]" />
            Bloqueio / exceção
          </span>
          {selectedProfile !== 'todos' && (
            <span className="inline-flex items-center gap-1.5 text-[#0F3D4C] font-medium">
              <span className="inline-block h-2 w-2 rounded-full border-2 border-[#0F3D4C]" />
              Papel direto (R/A)
            </span>
          )}
        </div>
      </div>

      {/* DESKTOP INTERACTIVE SERPENTINE CANVAS (lg+) */}
      <div className="hidden lg:block p2p-canvas-grid p-4">
        <div className="relative w-full max-w-[1120px] mx-auto" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
          {/* SVG Connector Layer */}
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="absolute inset-0 w-full h-full pointer-events-none select-none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="arrow-neutral"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 8 5 L 1 8 z" fill="#AEBEC6" />
              </marker>
              <marker
                id="arrow-teal"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 8 5 L 1 8 z" fill="#0F3D4C" />
              </marker>
              <marker
                id="arrow-terra"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 8 5 L 1 8 z" fill="#C2593F" />
              </marker>
            </defs>

            {/* Subtle macro-phase brackets above Row 1 */}
            <g className="fill-[#647B86] text-[10px] font-medium" style={{ fontFamily: 'var(--font-sans)' }}>
              <line x1="36" y1="22" x2="524" y2="22" stroke="#D7E0E4" strokeWidth="1" />
              <text x="280" y="15" textAnchor="middle">
                Sourcing e Requisição
              </text>
              <line x1="596" y1="22" x2="1084" y2="22" stroke="#D7E0E4" strokeWidth="1" />
              <text x="840" y="15" textAnchor="middle">
                Negociação e Contratação
              </text>
            </g>

            {/* Subtle macro-phase labels between Row 1 and Row 2 */}
            <g className="fill-[#647B86] text-[10px] font-medium" style={{ fontFamily: 'var(--font-sans)' }}>
              <line x1="596" y1="194" x2="1084" y2="194" stroke="#D7E0E4" strokeWidth="1" />
              <text x="840" y="187" textAnchor="middle">
                Execução e Recebimento
              </text>
              <line x1="36" y1="194" x2="524" y2="194" stroke="#D7E0E4" strokeWidth="1" />
              <text x="280" y="187" textAnchor="middle">
                Faturamento, Conciliação e Liquidação
              </text>
            </g>

            {/* Normal 7 Connecting Segments */}
            {[1, 2, 3, 4, 5, 6, 7].map((fromId) => {
              const seg = getConnectorSegment(fromId, fromId + 1);
              const isBlockedDirect =
                isExceptionMode &&
                fromId === triggerId &&
                exceptionStatus !== 'resolved';
              const isCompleted = fromId < activeStageId;
              const isCurrentSeg = fromId === activeStageId && !isBlockedDirect;

              return (
                <g key={fromId}>
                  {/* Base track */}
                  <path
                    d={seg.d}
                    fill="none"
                    stroke={
                      isBlockedDirect
                        ? '#E5CEC8'
                        : isCompleted
                        ? '#0F3D4C'
                        : '#CFD9DE'
                    }
                    strokeWidth={isCompleted ? 2.5 : 2}
                    strokeDasharray={isBlockedDirect ? '5 5' : undefined}
                    markerEnd={
                      isBlockedDirect
                        ? undefined
                        : isCompleted
                        ? 'url(#arrow-teal)'
                        : 'url(#arrow-neutral)'
                    }
                  />
                  {/* Animated flow dash on active segment */}
                  {isCurrentSeg && (isPlaying || stepProgress > 0) && (
                    <path
                      d={seg.d}
                      fill="none"
                      stroke="#0F3D4C"
                      strokeWidth={2.5}
                      className="animate-flow-dash"
                      markerEnd="url(#arrow-teal)"
                    />
                  )}
                </g>
              );
            })}

            {/* Exception Diversion & Return Paths */}
            {isExceptionMode && (
              <g>
                {/* Downward diversion to HOLD */}
                <path
                  d={diversionPath}
                  fill="none"
                  stroke={exceptionStatus === 'resolved' ? '#0F3D4C' : '#C2593F'}
                  strokeWidth={2.5}
                  className={exceptionStatus !== 'resolved' ? 'animate-flow-dash' : undefined}
                  markerEnd={
                    exceptionStatus === 'resolved'
                      ? 'url(#arrow-teal)'
                      : 'url(#arrow-terra)'
                  }
                />
                {/* Return curve back to normal flow */}
                <path
                  d={returnPath}
                  fill="none"
                  stroke={exceptionStatus === 'resolved' ? '#0F3D4C' : '#C2593F'}
                  strokeWidth={2}
                  strokeDasharray={exceptionStatus === 'resolved' ? undefined : '6 5'}
                  className={exceptionStatus === 'resolved' ? 'animate-flow-dash' : undefined}
                  markerEnd={
                    exceptionStatus === 'resolved'
                      ? 'url(#arrow-teal)'
                      : 'url(#arrow-terra)'
                  }
                />
                {/* Small pathway label */}
                <text
                  x={(holdCenter.cx - HOLD_W / 2 + returnCenter.cx) / 2}
                  y={holdCenter.cy + 18}
                  textAnchor="middle"
                  fill={exceptionStatus === 'resolved' ? '#0F3D4C' : '#973D26'}
                  fontSize="10.5"
                  fontWeight="600"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {exceptionStatus === 'resolved'
                    ? 'Exceção saneada · retoma fluxo'
                    : 'Retorno após saneamento'}
                </text>
              </g>
            )}

            {/* Moving Document Packet Indicator */}
            {(activeStageId < 8 || isExceptionMode) && (
              <g
                style={{
                  transform: `translate(${packet.x}px, ${packet.y}px)`,
                  transition: isPlaying && !packet.isAlert ? 'none' : 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {packet.isAlert && (
                  <circle
                    r="15"
                    fill="#C2593F"
                    fillOpacity="0.18"
                    className="animate-exception-ring"
                  />
                )}
                <circle
                  r="8"
                  fill={packet.isAlert ? '#C2593F' : '#0F3D4C'}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <circle r="2.2" fill="#FFFFFF" />
              </g>
            )}

            {/* Quiet Normal-Mode Guide Text in Bottom Area */}
            {!isExceptionMode && (
              <g>
                <rect
                  x="190"
                  y="386"
                  width="740"
                  height="48"
                  rx="10"
                  fill="#F8FAFB"
                  stroke="#E1E8EC"
                  strokeWidth="1"
                />
                <text
                  x="560"
                  y="415"
                  textAnchor="middle"
                  fill="#4A606A"
                  fontSize="12"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  Caminho nominal ativo: do registro da PR à liquidação bancária. Use “Simular Exceção” para ativar o bloqueio automático de governança.
                </text>
              </g>
            )}
          </svg>

          {/* HTML Interactive Stage Nodes */}
          {stages.map((stage) => {
            const pos = STAGE_CENTERS[stage.id];
            const Icon = STAGE_ICONS[stage.id];
            const isActive = activeStageId === stage.id;
            const isSelected = selectedStageId === stage.id;
            const isPassed = stage.id < activeStageId;
            const isExceptionTrigger =
              isExceptionMode &&
              stage.id === triggerId &&
              exceptionStatus !== 'resolved';
            const { role, isMuted, isPrimaryRole } = getRoleEmphasis(stage);

            const leftPct = ((pos.cx - NODE_W / 2) / VIEW_W) * 100;
            const topPct = ((pos.cy - NODE_H / 2) / VIEW_H) * 100;
            const wPct = (NODE_W / VIEW_W) * 100;
            const hPct = (NODE_H / VIEW_H) * 100;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectStage(stage.id)}
                aria-label={`Etapa ${stage.code}: ${stage.title}. SLA: ${stage.slaLabel}`}
                aria-pressed={isSelected}
                className={`group absolute flex flex-col justify-between text-left rounded-xl p-3.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] focus-visible:ring-offset-2 ${
                  isExceptionTrigger
                    ? 'bg-[#FDF4F2] border-2 border-[#C2593F]'
                    : isSelected
                    ? 'bg-[#0F3D4C] border border-[#0F3D4C] text-white'
                    : isActive
                    ? 'bg-[#EBF2F4] border-2 border-[#0F3D4C] text-[#14262E]'
                    : isPrimaryRole
                    ? 'bg-white border-2 border-[#0F3D4C]/70 text-[#14262E] hover:border-[#0F3D4C]'
                    : isPassed
                    ? 'bg-white border border-[#B8CDD4] text-[#14262E] hover:border-[#0F3D4C]'
                    : 'bg-white border border-[#D7E0E4] text-[#14262E] hover:border-[#8DA6B1]'
                } ${isMuted && !isSelected && !isActive ? 'opacity-50 hover:opacity-85' : 'opacity-100'}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${wPct}%`,
                  height: `${hPct}%`,
                }}
              >
                {/* Top row: Code + Icon / Role */}
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums ${
                        isExceptionTrigger
                          ? 'text-[#973D26]'
                          : isSelected
                          ? 'text-[#C8DDE3]'
                          : 'text-[#0F3D4C]'
                      }`}
                    >
                      {stage.code}
                    </span>
                    <span
                      aria-hidden="true"
                      className={isSelected ? 'text-white/35' : 'text-[#C2CED4]'}
                    >
                      ·
                    </span>
                    <span
                      className={`font-mono text-[11px] truncate ${
                        isExceptionTrigger
                          ? 'text-[#973D26]'
                          : isSelected
                          ? 'text-white/85'
                          : 'text-[#4A606A]'
                      }`}
                    >
                      {stage.acronym}
                    </span>
                  </div>

                  {role ? (
                    <span
                      title={RACI_LEGEND[role].label}
                      className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : role === 'R' || role === 'A'
                          ? 'bg-[#0F3D4C] text-white'
                          : 'bg-[#ECF1F3] text-[#4A606A]'
                      }`}
                    >
                      {role}
                    </span>
                  ) : isExceptionTrigger ? (
                    <AlertTriangle className="w-4 h-4 text-[#C2593F] shrink-0" aria-hidden="true" />
                  ) : isPassed ? (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#C8DDE3]' : 'text-[#0F3D4C]'}`}
                      aria-hidden="true"
                    />
                  ) : (
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-white/85' : 'text-[#647B86] group-hover:text-[#0F3D4C]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Middle: Title */}
                <div className="my-0.5">
                  <div
                    className={`font-semibold text-[13px] leading-snug line-clamp-2 ${
                      isExceptionTrigger
                        ? 'text-[#7F2E1A]'
                        : isSelected
                        ? 'text-white'
                        : 'text-[#14262E]'
                    }`}
                  >
                    {stage.shortTitle}
                  </div>
                </div>

                {/* Bottom: SLA & subtle progress bar */}
                <div className="w-full space-y-1.5">
                  <div
                    className={`flex items-center justify-between gap-1 text-[11px] tabular-nums ${
                      isExceptionTrigger
                        ? 'text-[#973D26] font-medium'
                        : isSelected
                        ? 'text-white/80'
                        : 'text-[#4A606A]'
                    }`}
                  >
                    <span className="truncate">
                      {isExceptionTrigger ? 'Bloqueado' : stage.slaLabel}
                    </span>
                  </div>

                  {/* Thin progress hairline when active & progressing */}
                  <div
                    className={`h-[2px] w-full rounded-full overflow-hidden ${
                      isSelected ? 'bg-white/20' : 'bg-[#E5ECEF]'
                    }`}
                  >
                    <div
                      className={`h-full transition-none ${
                        isExceptionTrigger
                          ? 'bg-[#C2593F]'
                          : isSelected
                          ? 'bg-white'
                          : 'bg-[#0F3D4C]'
                      }`}
                      style={{
                        width: isPassed
                          ? '100%'
                          : isActive
                          ? `${Math.round(stepProgress * 100)}%`
                          : '0%',
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}

          {/* Exception Hold Node Overlay */}
          {isExceptionMode && (
            <button
              type="button"
              onClick={onFocusException}
              className={`absolute flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border-2 text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C2593F] ${
                exceptionStatus === 'resolved'
                  ? 'bg-[#E8F0F2] border-[#0F3D4C] text-[#0F3D4C]'
                  : 'bg-[#FDF4F2] border-[#C2593F] text-[#7F2E1A]'
              }`}
              style={{
                left: `${((holdCenter.cx - HOLD_W / 2) / VIEW_W) * 100}%`,
                top: `${((holdCenter.cy - HOLD_H / 2) / VIEW_H) * 100}%`,
                width: `${(HOLD_W / VIEW_W) * 100}%`,
                height: `${(HOLD_H / VIEW_H) * 100}%`,
              }}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {exceptionStatus === 'resolved' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#0F3D4C] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-[#C2593F] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wide">
                    {exceptionStatus === 'resolved'
                      ? 'Liberado · Reprocessado'
                      : `${exceptionScenario.holdCode} · Retenção Ativa`}
                  </div>
                  <div className="text-[12.5px] font-semibold leading-tight truncate mt-0.5">
                    {exceptionScenario.label}
                  </div>
                  <div className="text-[11px] opacity-80 tabular-nums mt-0.5">
                    Resolução: passo {Math.min(4, resolutionStepIndex)}/4
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0 opacity-75" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* MOBILE / TABLET VERTICAL TRACK (< lg) */}
      <div className="lg:hidden p-4 space-y-2.5 bg-[#FAFBFB]">
        {stages.map((stage, index) => {
          const isActive = activeStageId === stage.id;
          const isSelected = selectedStageId === stage.id;
          const isPassed = stage.id < activeStageId;
          const isExceptionTrigger =
            isExceptionMode &&
            stage.id === triggerId &&
            exceptionStatus !== 'resolved';
          const { role, isMuted } = getRoleEmphasis(stage);

          return (
            <div key={stage.id} className="space-y-2">
              <button
                type="button"
                onClick={() => onSelectStage(stage.id)}
                className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-colors ${
                  isExceptionTrigger
                    ? 'bg-[#FDF4F2] border-[#C2593F] text-[#7F2E1A]'
                    : isSelected
                    ? 'bg-[#0F3D4C] border-[#0F3D4C] text-white'
                    : isActive
                    ? 'bg-[#EBF2F4] border-[#0F3D4C] text-[#14262E]'
                    : 'bg-white border-[#D7E0E4] text-[#14262E]'
                } ${isMuted && !isSelected && !isActive ? 'opacity-55' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                      isExceptionTrigger
                        ? 'text-[#973D26]'
                        : isSelected
                        ? 'text-[#C8DDE3]'
                        : 'text-[#0F3D4C]'
                    }`}
                  >
                    {stage.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{stage.shortTitle}</div>
                    <div
                      className={`text-xs truncate ${
                        isSelected ? 'text-white/80' : 'text-[#4A606A]'
                      }`}
                    >
                      {stage.slaLabel} · {stage.ownerLabel.split('/')[0].trim()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {role && (
                    <span
                      className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : role === 'R' || role === 'A'
                          ? 'bg-[#0F3D4C] text-white'
                          : 'bg-[#ECF1F3] text-[#4A606A]'
                      }`}
                    >
                      {role}
                    </span>
                  )}
                  {isExceptionTrigger ? (
                    <AlertTriangle className="w-4 h-4 text-[#C2593F]" aria-hidden="true" />
                  ) : isPassed ? (
                    <CheckCircle2
                      className={`w-4 h-4 ${isSelected ? 'text-[#C8DDE3]' : 'text-[#0F3D4C]'}`}
                      aria-hidden="true"
                    />
                  ) : (
                    <Clock
                      className={`w-4 h-4 ${isSelected ? 'text-white/75' : 'text-[#8DA6B1]'}`}
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>

              {/* Inline exception branch on mobile */}
              {isExceptionMode && stage.id === triggerId && (
                <button
                  type="button"
                  onClick={onFocusException}
                  className={`w-full ml-4 max-w-[calc(100%-1rem)] flex items-center gap-2.5 p-3 rounded-xl border-2 text-left ${
                    exceptionStatus === 'resolved'
                      ? 'bg-[#E8F0F2] border-[#0F3D4C] text-[#0F3D4C]'
                      : 'bg-[#FDF4F2] border-[#C2593F] text-[#7F2E1A]'
                  }`}
                >
                  {exceptionStatus === 'resolved' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 text-[#C2593F]" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] font-semibold">
                      {exceptionStatus === 'resolved' ? 'EXCEÇÃO LIBERADA' : exceptionScenario.holdCode}
                    </div>
                    <div className="text-xs font-semibold truncate">{exceptionScenario.label}</div>
                  </div>
                </button>
              )}

              {index < stages.length - 1 && (
                <div className="flex items-center pl-6 text-[#9EB0B8]" aria-hidden="true">
                  {index === 3 ? (
                    <ArrowDown className="w-3.5 h-3.5" />
                  ) : index > 3 ? (
                    <ArrowLeft className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5" />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
