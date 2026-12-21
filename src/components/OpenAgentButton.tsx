"use client";

import { Icon } from "./Icon";

export function OpenAgentButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("connect:open-agent"))}
      className="btn btn-primary"
    >
      <Icon name="headset" className="h-4 w-4" />
      {label}
    </button>
  );
}
