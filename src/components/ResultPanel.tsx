"use client";

import { useState } from "react";
import {
  Clock,
  Users,
  Check,
  Copy,
  Mail,
  RotateCcw,
  CheckSquare,
  Square,
} from "lucide-react";
import { MeetingSummary } from "@/lib/types";
import clsx from "clsx";

interface ResultPanelProps {
  result: MeetingSummary;
  onReset: () => void;
}

export default function ResultPanel({ result, onReset }: ResultPanelProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggleItem = (i: number) =>
    setChecked((prev) => ({ ...prev, [i]: !prev[i] }));

  const copyToClipboard = async () => {
    const lines: string[] = [
      `MEETING SUMMARY`,
      `${"─".repeat(40)}`,
      ``,
      result.summary,
      ``,
      `DECISIONS`,
      `${"─".repeat(40)}`,
      ...result.decisions.map((d) => `• ${d}`),
      ``,
      `ACTION ITEMS`,
      `${"─".repeat(40)}`,
      ...result.actions.map((a) => {
        const meta = [a.owner, a.due].filter(Boolean).join(" · ");
        return `☐ ${a.task}${meta ? `  (${meta})` : ""}`;
      }),
    ];
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const draftEmail = () => {
    const body = encodeURIComponent(
      `Hi all,\n\nHere's a summary of our meeting:\n\n${result.summary}\n\nAction items:\n${result.actions
        .map((a) => `• ${a.task}${a.owner ? ` (${a.owner})` : ""}`)
        .join("\n")}\n\nBest`
    );
    window.open(`mailto:?subject=Meeting%20Follow-up&body=${body}`);
  };

  return (
    <div className="space-y-4">
      {/* Meta */}
      <div className="flex flex-wrap gap-2">
        {result.duration && (
          <span className="inline-flex items-center gap-1.5 text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full">
            <Clock size={12} />
            {result.duration}
          </span>
        )}
        {result.participants?.length > 0 && (
          <span className="inline-flex items-center gap-1.5 text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full">
            <Users size={12} />
            {result.participants.join(", ")}
          </span>
        )}
      </div>

      {/* Summary */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Summary
        </p>
        <p className="text-sm text-gray-800 leading-relaxed">{result.summary}</p>
      </div>

      {/* Decisions */}
      {result.decisions?.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Decisions made
          </p>
          <ul className="space-y-2">
            {result.decisions.map((d, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 w-5 h-5 flex-shrink-0 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Check size={11} className="text-emerald-600" />
                </span>
                <span className="text-sm text-gray-800">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Items */}
      {result.actions?.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Action items
          </p>
          <ul className="divide-y divide-gray-100">
            {result.actions.map((a, i) => (
              <li
                key={i}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0 cursor-pointer group"
                onClick={() => toggleItem(i)}
              >
                <span className="mt-0.5 flex-shrink-0 text-gray-400 group-hover:text-indigo-500 transition-colors">
                  {checked[i] ? (
                    <CheckSquare size={18} className="text-indigo-500" />
                  ) : (
                    <Square size={18} />
                  )}
                </span>
                <div>
                  <p
                    className={clsx(
                      "text-sm transition-colors",
                      checked[i]
                        ? "line-through text-gray-400"
                        : "text-gray-800"
                    )}
                  >
                    {a.task}
                  </p>
                  {(a.owner || a.due) && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {[a.owner, a.due].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Export row */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-gray-700"
        >
          {copied ? (
            <Check size={13} className="text-emerald-500" />
          ) : (
            <Copy size={13} />
          )}
          {copied ? "Copied!" : "Copy"}
        </button>

        <button
          onClick={draftEmail}
          className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-gray-700"
        >
          <Mail size={13} />
          Draft follow-up email
        </button>

        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-gray-700 ml-auto"
        >
          <RotateCcw size={13} />
          New meeting
        </button>
      </div>
    </div>
  );
}
