"use client";

import { useEffect, useState } from "react";

const STEPS = [
  "Parsing transcript...",
  "Identifying speakers...",
  "Extracting key decisions...",
  "Generating action items...",
  "Finalizing summary...",
];

export default function LoadingState() {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }, 900);

    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 92) return p;
        return p + Math.random() * 12 + 4;
      });
    }, 500);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm text-center">
      <div className="flex justify-center gap-1.5 mb-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2.5 h-2.5 rounded-full bg-indigo-400"
            style={{
              animation: `pulse-dot 1.4s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>

      <p className="text-sm font-medium text-gray-700 mb-6">{STEPS[step]}</p>

      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${Math.min(progress, 92)}%` }}
        />
      </div>
    </div>
  );
}
