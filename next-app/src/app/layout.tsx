import React from "react";
import type { Metadata } from "next";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { UiFeedbackProvider } from "@/components/providers/UiFeedbackProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Qrew — Multi-Tenant Access Control Platform",
  description: "Enterprise multi-tenant management and hierarchical access-control platform.",
};

const ANTI_FOWC_STYLE = `
  html {
    background-color: #1A1715;
  }
  html:not([data-theme="dark"]) {
    background-color: #F7F4F0;
  }
  body {
    background-color: inherit;
    color: inherit;
  }
`;

const ANTI_FOWC_SCRIPT = `
  (function() {
    try {
      var theme = localStorage.getItem('qrew_ui_theme') || 'light';
      var isDark = theme === 'dark' || (theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      var root = document.documentElement;
      if (isDark) {
        root.setAttribute('data-theme', 'dark');
        root.style.backgroundColor = '#1A1715';
      } else {
        root.removeAttribute('data-theme');
        root.style.backgroundColor = '#F7F4F0';
      }
      var accent = localStorage.getItem('qrew_ui_accent');
      if (accent) {
        root.style.setProperty('--panel-accent', accent);
        root.style.setProperty('--color-accent', accent);
      }
      var sw = parseInt(localStorage.getItem('qrew_sidebar_width') || '', 10);
      if (sw >= 180 && sw <= 500) {
        root.style.setProperty('--sidebar-width', sw + 'px');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: ANTI_FOWC_STYLE }} />
        <script dangerouslySetInnerHTML={{ __html: ANTI_FOWC_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <StoreProvider>
          <ThemeProvider>
            <UiFeedbackProvider>{children}</UiFeedbackProvider>
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
