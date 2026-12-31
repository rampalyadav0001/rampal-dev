"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface WorkflowTrack {
  id: string;
  label: string;
  summary: string;
  metric: string;
  steps: { num: string; tag: string; title: string; desc: string }[];
}

const WORKFLOW_TRACKS: WorkflowTrack[] = [
  {
    id: "research-agent",
    label: "AI Research & Ops Agent",
    summary:
      "Multi-step reasoning agent replacing hours of manual document synthesis with cited, verified outputs.",
    metric: "14h/week saved · 98.6% grounding check",
    steps: [
      {
        num: "01",
        tag: "TRIGGER",
        title: "Intake & Scope",
        desc: "Parses brief, PDFs, or API payloads into structured task objectives and constraints.",
      },
      {
        num: "02",
        tag: "RETRIEVE",
        title: "Context Grounding",
        desc: "Pulls relevant internal records, docs, and live endpoints before generating any draft.",
      },
      {
        num: "03",
        tag: "EXECUTE",
        title: "Tool-Calling Planner",
        desc: "Runs calculations, transforms schemas, drafts artifacts, and validates citations.",
      },
      {
        num: "04",
        tag: "REVIEW",
        title: "Human Handoff",
        desc: "Routes low-confidence outputs to an approval queue before publishing or emailing.",
      },
    ],
  },
  {
    id: "support-triage",
    label: "Customer Support Triage",
    summary:
      "Automated ticket classification, order lookup, draft reply generation, and instant CRM logging.",
    metric: "72% faster first response · full audit trail",
    steps: [
      {
        num: "01",
        tag: "WEBHOOK",
        title: "Message Ingestion",
        desc: "Captures inbound email, chat, or form requests with deduplication and spam filtering.",
      },
      {
        num: "02",
        tag: "CLASSIFY",
        title: "Intent & Priority",
        desc: "Detects urgency, sentiment, customer tier, and required billing or order context.",
      },
      {
        num: "03",
        tag: "RESOLVE",
        title: "Policy-Safe Action",
        desc: "Looks up account state and drafts or triggers approved status updates safely.",
      },
      {
        num: "04",
        tag: "SYNC",
        title: "Escalation & Analytics",
        desc: "Assigns complex cases to staff with full context summary and logs resolution metrics.",
      },
    ],
  },
  {
    id: "lead-automation",
    label: "Sales & Ops Pipeline",
    summary:
      "Zero-drop webhook orchestration syncing leads, enrichment, invoices, Slack alerts, and reporting.",
    metric: "99.98% delivery rate · idempotent retries",
    steps: [
      {
        num: "01",
        tag: "CAPTURE",
        title: "Schema Validation",
        desc: "Validates incoming CRM, Stripe, or web form payloads strictly before processing.",
      },
      {
        num: "02",
        tag: "ENRICH",
        title: "Normalize & Score",
        desc: "Deduplicates records, enriches company context, and computes lead routing score.",
      },
      {
        num: "03",
        tag: "ORCHESTRATE",
        title: "Multi-System Sync",
        desc: "Updates database, triggers onboarding tasks, and dispatches alerts with retry backoff.",
      },
      {
        num: "04",
        tag: "MONITOR",
        title: "Trace & Alerting",
        desc: "Streams structured execution logs so failures surface in seconds—never silently.",
      },
    ],
  },
];

export default function WorkflowVisualizer() {
  const [activeId, setActiveId] = useState<string>(WORKFLOW_TRACKS[0].id);
  const active =
    WORKFLOW_TRACKS.find((track) => track.id === activeId) ?? WORKFLOW_TRACKS[0];

  return (
    <div className="workflow-panel">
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
              onClick={() => setActiveId(track.id)}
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

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="workflow-steps" role="tabpanel">
            {active.steps.map((step, idx) => (
              <motion.div
                key={step.num}
                className="workflow-node"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="workflow-node-step">
                  <span>{step.num}</span>
                  <span>{step.tag}</span>
                </div>
                <h3 className="workflow-node-title">{step.title}</h3>
                <p className="workflow-node-desc">{step.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="workflow-outcome">
            <div>
              <div className="workflow-outcome-text">{active.summary}</div>
              <div className="workflow-outcome-metric" style={{ marginTop: 4 }}>
                {active.metric}
              </div>
            </div>
            <Link href="/contact" className="btn btn-accent btn-sm">
              Automate a workflow <ArrowRight size={15} />
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
