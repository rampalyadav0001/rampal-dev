"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Play, RotateCcw } from "lucide-react";

interface WorkflowTrack {
  id: string;
  label: string;
  metric: string;
  steps: { num: string; tag: string; title: string; desc: string; ms: string }[];
}

const WORKFLOW_TRACKS: WorkflowTrack[] = [
  {
    id: "research-agent",
    label: "AI Research Agent",
    metric: "14h/wk saved · 98.6% grounded",
    steps: [
      { num: "01", tag: "TRIGGER", title: "Intake", desc: "Brief & PDFs parsed into tasks.", ms: "140ms" },
      { num: "02", tag: "RAG", title: "Retrieve", desc: "Verified docs & live context pulled.", ms: "310ms" },
      { num: "03", tag: "AGENT", title: "Execute", desc: "Tools called, metrics validated.", ms: "580ms" },
      { num: "04", tag: "GUARD", title: "Approve", desc: "Human review gate before send.", ms: "Ready" },
    ],
  },
  {
    id: "support-triage",
    label: "Support Triage",
    metric: "72% faster first reply",
    steps: [
      { num: "01", tag: "HOOK", title: "Ingest", desc: "Ticket deduped & structured.", ms: "62ms" },
      { num: "02", tag: "LLM", title: "Classify", desc: "Intent, urgency & tier scored.", ms: "190ms" },
      { num: "03", tag: "TOOL", title: "Resolve", desc: "Order lookup & safe reply draft.", ms: "240ms" },
      { num: "04", tag: "SYNC", title: "Escalate", desc: "CRM updated & staff alerted.", ms: "Synced" },
    ],
  },
  {
    id: "lead-automation",
    label: "Ops Automation",
    metric: "99.98% delivery rate",
    steps: [
      { num: "01", tag: "API", title: "Validate", desc: "Strict JSON schema check.", ms: "12ms" },
      { num: "02", tag: "DATA", title: "Enrich", desc: "Deduped & lead score computed.", ms: "88ms" },
      { num: "03", tag: "FLOW", title: "Sync", desc: "ERP, Slack & DB upserted.", ms: "124ms" },
      { num: "04", tag: "LOG", title: "Trace", desc: "Live telemetry & retry queue.", ms: "200 OK" },
    ],
  },
];

export default function WorkflowVisualizer() {
  const [activeId, setActiveId] = useState<string>(WORKFLOW_TRACKS[0].id);
  const [runningStep, setRunningStep] = useState<number>(-1);
  const [completed, setCompleted] = useState(false);

  const active =
    WORKFLOW_TRACKS.find((track) => track.id === activeId) ?? WORKFLOW_TRACKS[0];

  useEffect(() => {
    if (runningStep < 0 || runningStep >= active.steps.length) return;
    const t = window.setTimeout(() => {
      if (runningStep === active.steps.length - 1) {
        setRunningStep(-1);
        setCompleted(true);
      } else {
        setRunningStep((s) => s + 1);
      }
    }, 620);
    return () => window.clearTimeout(t);
  }, [runningStep, active.steps.length]);

  function startSimulation() {
    setCompleted(false);
    setRunningStep(0);
  }

  function switchTrack(id: string) {
    setActiveId(id);
    setRunningStep(-1);
    setCompleted(false);
  }

  const progressPct = completed
    ? 100
    : runningStep >= 0
      ? ((runningStep + 1) / active.steps.length) * 100
      : 0;

  return (
    <div className="workflow-panel">
      <div className="workflow-topbar">
        <div className="workflow-tabs" role="tablist" aria-label="Workflow examples">
          {WORKFLOW_TRACKS.map((track) => {
            const isActive = track.id === active.id;
            return (
              <button
                key={track.id}
                id={`workflow-tab-${track.id}`}
                role="tab"
                type="button"
                aria-selected={isActive}
                className={`workflow-tab${isActive ? " active" : ""}`}
                onClick={() => switchTrack(track.id)}
              >
                {isActive ? (
                  <motion.span
                    layoutId="workflow-active-pill"
                    className="workflow-tab-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                ) : null}
                {track.label}
              </button>
            );
          })}
        </div>

        <button
          id="workflow-simulate-btn"
          type="button"
          className="btn btn-accent btn-sm"
          onClick={startSimulation}
          disabled={runningStep >= 0}
        >
          {completed ? <RotateCcw size={14} /> : <Play size={14} />}
          {runningStep >= 0
            ? `Running step 0${runningStep + 1}...`
            : completed
              ? "Replay run"
              : "Simulate run"}
        </button>
      </div>

      {/* Animated Progress Rail */}
      <div className="workflow-rail" aria-hidden="true">
        <motion.div
          className="workflow-rail-fill"
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="workflow-steps" role="tabpanel">
            {active.steps.map((step, idx) => {
              const isRunning = runningStep === idx;
              const isDone = completed || (runningStep >= 0 && idx < runningStep);
              return (
                <motion.div
                  key={step.num}
                  className={`workflow-node${isRunning ? " running" : ""}${isDone ? " done" : ""}`}
                  animate={isRunning ? { scale: 1.02 } : { scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="workflow-node-step">
                    <span>
                      {step.num} · {step.tag}
                    </span>
                    <span className="workflow-ms">
                      {isDone ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        step.ms
                      )}
                    </span>
                  </div>
                  <h3 className="workflow-node-title">{step.title}</h3>
                  <p className="workflow-node-desc">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>

          <div className="workflow-outcome">
            <div className="workflow-outcome-metric">
              {completed ? "✓ Pipeline completed · " : ""}
              {active.metric}
            </div>
            <Link href="/contact" className="btn btn-secondary btn-sm">
              Build this for me <ArrowRight size={14} />
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
