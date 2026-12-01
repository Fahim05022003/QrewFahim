import React from "react";

export function RouteSuspenseFallback() {
  return (
    <div style={{ padding: "24px", color: "var(--color-text-muted)", fontSize: "13.5px" }}>
      Loading workspace...
    </div>
  );
}
