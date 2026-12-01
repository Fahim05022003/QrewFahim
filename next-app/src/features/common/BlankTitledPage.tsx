"use client";

import React from "react";

export function BlankTitledPage({ title }: { title: string }) {
  return (
    <div className="page-header" style={{ marginBottom: "24px" }}>
      <div className="page-title-group">
        <h1
          className="page-title"
          style={{
            fontSize: "24px",
            fontWeight: 700,
            color: "var(--color-text-primary)",
            margin: 0,
          }}
        >
          {title}
        </h1>
      </div>
    </div>
  );
}
