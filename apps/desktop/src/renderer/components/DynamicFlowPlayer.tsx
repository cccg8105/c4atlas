import { useEffect } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Square } from "lucide-react";
import type { DynamicSequenceDTO } from "@c4atlas/core";

export interface DynamicFlowPlayerProps {
  sequence: DynamicSequenceDTO;
  currentStepIndex: number;
  isPlaying: boolean;
  onStepChange: (nextIndex: number) => void;
  onTogglePlay: () => void;
  onStop: () => void;
}

/**
 * Reproductor flotante de flujos dinamicos paso a paso con atajos ArrowLeft, ArrowRight y Escape.
 */
export function DynamicFlowPlayer({
  sequence,
  currentStepIndex,
  isPlaying,
  onStepChange,
  onTogglePlay,
  onStop
}: DynamicFlowPlayerProps) {
  const totalSteps = sequence.orderedSteps.length;
  const currentStep = sequence.orderedSteps[currentStepIndex];

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) {
      return;
    }
    const timer = window.setInterval(() => {
      onStepChange(currentStepIndex + 1 >= totalSteps ? 0 : currentStepIndex + 1);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentStepIndex, totalSteps, onStepChange]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";
      if (isTyping || totalSteps === 0) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        onStepChange(Math.min(totalSteps - 1, currentStepIndex + 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        onStepChange(Math.max(0, currentStepIndex - 1));
      } else if (event.key === "Escape") {
        event.preventDefault();
        onStop();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentStepIndex, totalSteps, onStepChange, onStop]);

  if (totalSteps === 0 || !currentStep) {
    return null;
  }

  return (
    <div
      className="c4-flow-player"
      role="region"
      aria-label="Reproductor de flujo dinamico"
      data-testid="dynamic-flow-player"
    >
      <div className="c4-flow-controls">
        <button
          type="button"
          className="c4-btn"
          aria-label="Paso anterior"
          disabled={currentStepIndex === 0}
          onClick={() => onStepChange(Math.max(0, currentStepIndex - 1))}
        >
          <ChevronLeft size={14} />
        </button>

        <button
          type="button"
          className="c4-btn c4-btn-primary"
          aria-label={isPlaying ? "Pausar flujo" : "Reproducir flujo"}
          onClick={onTogglePlay}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
        </button>

        <button
          type="button"
          className="c4-btn"
          aria-label="Paso siguiente"
          disabled={currentStepIndex >= totalSteps - 1}
          onClick={() => onStepChange(Math.min(totalSteps - 1, currentStepIndex + 1))}
        >
          <ChevronRight size={14} />
        </button>

        <button
          type="button"
          className="c4-btn"
          aria-label="Detener flujo"
          onClick={onStop}
        >
          <Square size={12} />
        </button>
      </div>

      <div className="c4-flow-info">
        <strong>
          Paso {currentStepIndex + 1} de {totalSteps}:
        </strong>{" "}
        <span>
          {currentStep.sourceName} -&gt; {currentStep.targetName}: {currentStep.description}
          {currentStep.protocol ? ` [${currentStep.protocol}]` : ""}
        </span>
      </div>
    </div>
  );
}
