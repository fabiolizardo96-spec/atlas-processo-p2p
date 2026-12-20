/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  EXCEPTION_SCENARIOS,
  ExceptionScenario,
  P2P_STAGES,
  PROFILES,
  ProfileId,
} from './data/p2pData';
import { P2PTrack } from './components/P2PTrack';
import { StageInspector } from './components/StageInspector';
import { ExceptionScene } from './components/ExceptionScene';
import { RaciMatrixView } from './components/RaciMatrixView';
import { GovernanceSlaView } from './components/GovernanceSlaView';

type ViewMode = 'trilha' | 'raci' | 'governanca';
type SpeedOption = 0.5 | 1 | 2;

const BASE_STEP_DURATION_MS = 3800;

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('trilha');
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [selectedStageId, setSelectedStageId] = useState<number>(1);
  const [selectedProfile, setSelectedProfile] = useState<ProfileId>('todos');
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [speed, setSpeed] = useState<SpeedOption>(1);
  const [stepProgress, setStepProgress] = useState<number>(0);

  // Exception state
  const [isExceptionMode, setIsExceptionMode] = useState<boolean>(false);
  const [exceptionScenarioId, setExceptionScenarioId] =
    useState<ExceptionScenario['id']>('price_variance');
  const [exceptionStatus, setExceptionStatus] = useState<
    'blocked' | 'resolving' | 'resolved'
  >('blocked');
  const [resolutionStepIndex, setResolutionStepIndex] = useState<number>(0);

  const exceptionSectionRef = useRef<HTMLDivElement | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const progressRef = useRef<number>(0);

  const currentStage = useMemo(
    () => P2P_STAGES.find((s) => s.id === selectedStageId) ?? P2P_STAGES[0],
    [selectedStageId]
  );

  const currentProfile = useMemo(
    () => PROFILES.find((p) => p.id === selectedProfile) ?? PROFILES[0],
    [selectedProfile]
  );

  const currentException = useMemo(
    () =>
      EXCEPTION_SCENARIOS.find((e) => e.id === exceptionScenarioId) ??
      EXCEPTION_SCENARIOS[0],
    [exceptionScenarioId]
  );

  const profileLeadCount = useMemo(() => {
    if (selectedProfile === 'todos') return P2P_STAGES.length;
    return P2P_STAGES.filter(
      (s) => s.raci[selectedProfile] === 'R' || s.raci[selectedProfile] === 'A'
    ).length;
  }, [selectedProfile]);

  // Smooth auto-progression loop using requestAnimationFrame
  useEffect(() => {
    const shouldAnimate =
      isPlaying &&
      viewMode === 'trilha' &&
      !(isExceptionMode && exceptionStatus !== 'resolved');

    if (!shouldAnimate) {
      lastFrameTimeRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const delta = now - lastFrameTimeRef.current;
      lastFrameTimeRef.current = now;

      const duration = BASE_STEP_DURATION_MS / speed;
      const nextProgress = progressRef.current + delta / duration;

      if (nextProgress >= 1) {
        progressRef.current = 0;
        setStepProgress(0);
        setActiveStageId((prev) => {
          const next = prev >= 8 ? 1 : prev + 1;
          setSelectedStageId(next);
          return next;
        });
      } else {
        progressRef.current = nextProgress;
        setStepProgress(nextProgress);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, speed, viewMode, isExceptionMode, exceptionStatus]);

  const handleSelectStage = useCallback((stageId: number) => {
    setActiveStageId(stageId);
    setSelectedStageId(stageId);
    progressRef.current = 0;
    setStepProgress(0);
    setIsPlaying(false);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isExceptionMode && exceptionStatus !== 'resolved') {
      // Allow exiting exception pause cleanly if user hits play
      setIsExceptionMode(false);
    }
    setIsPlaying((prev) => !prev);
  }, [isExceptionMode, exceptionStatus]);

  const handleStepBack = useCallback(() => {
    const prevId = activeStageId <= 1 ? 8 : activeStageId - 1;
    setActiveStageId(prevId);
    setSelectedStageId(prevId);
    progressRef.current = 0;
    setStepProgress(0);
    setIsPlaying(false);
  }, [activeStageId]);

  const handleStepForward = useCallback(() => {
    const nextId = activeStageId >= 8 ? 1 : activeStageId + 1;
    setActiveStageId(nextId);
    setSelectedStageId(nextId);
    progressRef.current = 0;
    setStepProgress(0);
    setIsPlaying(false);
  }, [activeStageId]);

  const handleReset = useCallback(() => {
    setIsExceptionMode(false);
    setExceptionStatus('blocked');
    setResolutionStepIndex(0);
    setActiveStageId(1);
    setSelectedStageId(1);
    progressRef.current = 0;
    setStepProgress(0);
    setIsPlaying(true);
  }, []);

  const activateExceptionMode = useCallback(
    (scenarioId?: ExceptionScenario['id']) => {
      const targetId = scenarioId ?? exceptionScenarioId;
      const scenario =
        EXCEPTION_SCENARIOS.find((e) => e.id === targetId) ??
        EXCEPTION_SCENARIOS[0];

      setViewMode('trilha');
      setExceptionScenarioId(scenario.id);
      setIsExceptionMode(true);
      setExceptionStatus('blocked');
      setResolutionStepIndex(0);
      setActiveStageId(scenario.triggerStageId);
      setSelectedStageId(scenario.triggerStageId);
      progressRef.current = 0.5;
      setStepProgress(0.5);
      setIsPlaying(false);

      window.setTimeout(() => {
        exceptionSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 80);
    },
    [exceptionScenarioId]
  );

  const handleExitException = useCallback(() => {
    const wasResolved = exceptionStatus === 'resolved';
    const nextStage = wasResolved ? currentException.returnStageId : activeStageId;
    setIsExceptionMode(false);
    setExceptionStatus('blocked');
    setResolutionStepIndex(0);
    setActiveStageId(nextStage);
    setSelectedStageId(nextStage);
    progressRef.current = 0;
    setStepProgress(0);
  }, [exceptionStatus, currentException.returnStageId, activeStageId]);

  const handleAdvanceResolution = useCallback(() => {
    setResolutionStepIndex((prev) => {
      const next = Math.min(4, prev + 1);
      if (next >= 4) {
        setExceptionStatus('resolved');
        setSelectedStageId(currentException.returnStageId);
        progressRef.current = 1;
        setStepProgress(1);
      } else {
        setExceptionStatus('resolving');
      }
      return next;
    });
  }, [currentException.returnStageId]);

  const handleResetException = useCallback(() => {
    setResolutionStepIndex(0);
    setExceptionStatus('blocked');
    setActiveStageId(currentException.triggerStageId);
    setSelectedStageId(currentException.triggerStageId);
    progressRef.current = 0.5;
    setStepProgress(0.5);
  }, [currentException.triggerStageId]);

  const handleFocusException = useCallback(() => {
    exceptionSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, []);

  const handleJumpToStage = useCallback((stageId: number) => {
    setViewMode('trilha');
    setActiveStageId(stageId);
    setSelectedStageId(stageId);
    progressRef.current = 0;
    setStepProgress(0);
    setIsPlaying(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F8] text-[#14262E]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#D7E0E4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => setViewMode('trilha')}
            className="text-lg font-bold tracking-tight text-[#0F3D4C] whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Procure-to-Pay
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Navegação principal"
            className="flex items-center gap-5 sm:gap-7 text-sm font-medium overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setViewMode('trilha')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'trilha'
                  ? 'border-[#0F3D4C] text-[#0F3D4C]'
                  : 'border-transparent text-[#4A606A] hover:text-[#14262E]'
              }`}
            >
              Trilha
            </button>
            <button
              type="button"
              onClick={() => setViewMode('raci')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'raci'
                  ? 'border-[#0F3D4C] text-[#0F3D4C]'
                  : 'border-transparent text-[#4A606A] hover:text-[#14262E]'
              }`}
            >
              Matriz RACI
            </button>
            <button
              type="button"
              onClick={() => setViewMode('governanca')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'governanca'
                  ? 'border-[#0F3D4C] text-[#0F3D4C]'
                  : 'border-transparent text-[#4A606A] hover:text-[#14262E]'
              }`}
            >
              Governança
            </button>
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() =>
                isExceptionMode ? handleExitException() : activateExceptionMode()
              }
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isExceptionMode
                  ? 'bg-[#0F3D4C] text-white hover:bg-[#0B2E3A]'
                  : 'bg-[#C2593F] text-white hover:bg-[#A94B34]'
              }`}
            >
              {!isExceptionMode && (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isExceptionMode ? 'Voltar ao normal' : 'Simular Exceção'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8 space-y-6">
        {viewMode === 'trilha' && (
          <>
            {/* Intro Heading + Playback Controls Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-medium text-[#4A606A]">
                  Procurement Corporativo · Governança e Fluxo Operacional
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14262E] [text-wrap:balance]">
                  Ciclo interativo Procure-to-Pay da requisição à liquidação
                </h1>
              </div>

              {/* Playback Control Bar */}
              <div
                aria-label="Controles de reprodução da animação"
                className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white border border-[#D7E0E4] self-start lg:self-auto"
              >
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0F3D4C] text-white hover:bg-[#0B2E3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPlaying && !(isExceptionMode && exceptionStatus !== 'resolved') ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reproduzir</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleStepBack}
                  aria-label="Etapa anterior"
                  className="p-2 rounded-lg text-[#4A606A] hover:text-[#14262E] hover:bg-[#F4F7F8] transition-colors cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleStepForward}
                  aria-label="Próxima etapa"
                  className="p-2 rounded-lg text-[#4A606A] hover:text-[#14262E] hover:bg-[#F4F7F8] transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reiniciar ciclo"
                  className="p-2 rounded-lg text-[#4A606A] hover:text-[#14262E] hover:bg-[#F4F7F8] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>

                <span className="h-5 w-px bg-[#DCE5E9] mx-0.5" aria-hidden="true" />

                <div
                  className="flex items-center gap-0.5"
                  role="group"
                  aria-label="Velocidade da animação"
                >
                  {([0.5, 1, 2] as SpeedOption[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSpeed(opt)}
                      className={`px-2 py-1.5 text-[11px] font-mono font-medium rounded-md transition-colors tabular-nums cursor-pointer ${
                        speed === opt
                          ? 'bg-[#E8F0F2] text-[#0F3D4C] font-semibold'
                          : 'text-[#647B86] hover:text-[#14262E]'
                      }`}
                    >
                      {opt}×
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Profile Selector Strip */}
            <section
              aria-label="Seletor de perfil corporativo"
              className="rounded-xl border border-[#D7E0E4] bg-white px-4 py-3.5 sm:px-5 space-y-2.5"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#0F3D4C] whitespace-nowrap shrink-0">
                  Visualizar por perfil
                </span>

                <div className="flex items-center gap-1 overflow-x-auto p2p-scroll pb-0.5">
                  {PROFILES.map((profile) => {
                    const isActive = profile.id === selectedProfile;
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setSelectedProfile(profile.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#0F3D4C] text-white'
                            : 'bg-[#F4F7F8] text-[#4A606A] hover:text-[#14262E] hover:bg-[#E8F0F2]'
                        }`}
                      >
                        {profile.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EEF2F4] text-xs text-[#4A606A]">
                <p>
                  <strong className="font-semibold text-[#14262E]">
                    {currentProfile.label} ({currentProfile.department}):
                  </strong>{' '}
                  {currentProfile.summary}
                </p>
                <div className="flex items-center gap-3 shrink-0 font-mono text-[11px] tabular-nums">
                  <span className="text-[#0F3D4C] font-semibold">
                    {selectedProfile === 'todos'
                      ? '8 etapas mapeadas'
                      : `${profileLeadCount} etapa${profileLeadCount === 1 ? '' : 's'} direta${profileLeadCount === 1 ? '' : 's'} (R/A)`}
                  </span>
                  <span aria-hidden="true" className="text-[#C2CED4]">·</span>
                  <span>KPI: {currentProfile.primaryKpi}</span>
                </div>
              </div>
            </section>

            {/* 8-Stage Interactive Animated Track */}
            <P2PTrack
              stages={P2P_STAGES}
              activeStageId={activeStageId}
              selectedStageId={selectedStageId}
              selectedProfile={selectedProfile}
              isPlaying={isPlaying}
              stepProgress={stepProgress}
              isExceptionMode={isExceptionMode}
              exceptionScenario={currentException}
              exceptionStatus={exceptionStatus}
              resolutionStepIndex={resolutionStepIndex}
              onSelectStage={handleSelectStage}
              onFocusException={handleFocusException}
            />

            {/* Exception Scene (shown immediately below track when active) */}
            {isExceptionMode && (
              <div ref={exceptionSectionRef}>
                <ExceptionScene
                  scenario={currentException}
                  status={exceptionStatus}
                  resolutionStepIndex={resolutionStepIndex}
                  onChangeScenario={(id) => activateExceptionMode(id)}
                  onAdvanceResolution={handleAdvanceResolution}
                  onResetException={handleResetException}
                  onExitException={handleExitException}
                />
              </div>
            )}

            {/* Selected Stage Detail Inspector */}
            <StageInspector
              stage={currentStage}
              selectedProfile={selectedProfile}
              onPrevStage={() => handleSelectStage(Math.max(1, selectedStageId - 1))}
              onNextStage={() => handleSelectStage(Math.min(8, selectedStageId + 1))}
              onOpenRaci={() => setViewMode('raci')}
            />
          </>
        )}

        {viewMode === 'raci' && (
          <RaciMatrixView
            stages={P2P_STAGES}
            selectedProfile={selectedProfile}
            onSelectProfile={setSelectedProfile}
            onJumpToStage={handleJumpToStage}
          />
        )}

        {viewMode === 'governanca' && (
          <GovernanceSlaView
            stages={P2P_STAGES}
            onJumpToStage={handleJumpToStage}
            onSimulateException={() => activateExceptionMode('price_variance')}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#DCE5E9] bg-white mt-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#647B86]">
          <p>
            Referência corporativa de Procurement · Ciclo Procure-to-Pay (PR, DoA, RFx, PO, GR/SES, NF-e, 3-Way Match, Payment Run)
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="text-[#0F3D4C] font-medium hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reiniciar demonstração
          </button>
        </div>
      </footer>
    </div>
  );
}
