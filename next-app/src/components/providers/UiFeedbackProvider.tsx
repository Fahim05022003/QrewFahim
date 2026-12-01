"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { QrewIcon } from "@/components/ui/Icons";

type ToastType = "success" | "info" | "danger" | "error" | "warning";

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
  leaving: boolean;
}

interface ModalState {
  title: string;
  body: React.ReactNode;
  footer?: React.ReactNode;
}

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  confirmClass?: string;
  danger?: boolean;
  onConfirm?: () => void;
}

interface UiFeedbackContextValue {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  openModal: (opts: ModalState) => void;
  closeModal: () => void;
  confirmDialog: (opts: ConfirmOptions) => void;
}

const UiFeedbackContext = createContext<UiFeedbackContextValue | null>(null);

export function UiFeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const nextToastId = useRef(1);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 200);
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "success", duration = 3200) => {
      const normalizedType = type === "error" ? "danger" : type;
      const id = nextToastId.current++;
      setToasts((prev) => [...prev, { id, message, type: normalizedType, leaving: false }]);
      setTimeout(() => {
        dismissToast(id);
      }, duration);
    },
    [dismissToast]
  );

  const closeModal = useCallback(() => {
    setModalVisible(false);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
    }
    setTimeout(() => {
      setModal(null);
    }, 200);
  }, []);

  const openModal = useCallback((opts: ModalState) => {
    setModal(opts);
    setModalVisible(true);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
    }
  }, []);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal, closeModal]);

  const confirmDialog = useCallback(
    ({
      title = "Confirm Action",
      message,
      confirmText = "Confirm",
      confirmClass = "btn-danger",
      danger,
      onConfirm,
    }: ConfirmOptions) => {
      const btnCls = danger ? "btn-danger" : confirmClass;
      openModal({
        title,
        body: (
          <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
            <div style={{ color: "var(--color-danger)", flexShrink: 0, marginTop: "2px" }}>
              <QrewIcon name="alert" />
            </div>
            <p style={{ fontSize: "13.5px", color: "var(--color-text-primary)", lineHeight: 1.5 }}>{message}</p>
          </div>
        ),
        footer: (
          <>
            <button type="button" className="btn btn-secondary" onClick={closeModal}>
              Cancel
            </button>
            <button
              type="button"
              className={`btn ${btnCls}`}
              id="confirm-dialog-btn"
              onClick={() => {
                closeModal();
                onConfirm?.();
              }}
            >
              {confirmText}
            </button>
          </>
        ),
      });
    },
    [openModal, closeModal]
  );

  const value = useMemo<UiFeedbackContextValue>(
    () => ({ showToast, openModal, closeModal, confirmDialog }),
    [showToast, openModal, closeModal, confirmDialog]
  );

  return (
    <UiFeedbackContext.Provider value={value}>
      {children}

      {toasts.length > 0 ? (
        <div id="toast-container" className="toast-container">
          {toasts.map((t) => {
            const iconName = t.type === "danger" || t.type === "warning" ? "alert" : t.type === "info" ? "info" : "check";
            return (
              <div
                key={t.id}
                className={`toast toast-${t.type}`}
                style={
                  t.leaving
                    ? { opacity: 0, transform: "translateY(12px)", transition: "opacity 0.2s, transform 0.2s" }
                    : undefined
                }
              >
                <span style={{ display: "flex", alignItems: "center" }}>
                  <QrewIcon name={iconName} />
                </span>
                <span>{t.message}</span>
              </div>
            );
          })}
        </div>
      ) : null}

      {modal ? (
        <div
          id="modal-overlay"
          className={`modal-overlay${modalVisible ? " show" : ""}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="modal-container" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-header">
              <h3 className="modal-title" id="modal-title">
                {modal.title}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                id="modal-close-btn"
                aria-label="Close dialog"
                onClick={closeModal}
              >
                <QrewIcon name="close" />
              </button>
            </div>
            <div className="modal-body" id="modal-body">
              {modal.body}
            </div>
            {modal.footer ? <div className="modal-footer">{modal.footer}</div> : null}
          </div>
        </div>
      ) : null}
    </UiFeedbackContext.Provider>
  );
}

export function useUiFeedback(): UiFeedbackContextValue {
  const ctx = useContext(UiFeedbackContext);
  if (!ctx) {
    throw new Error("useUiFeedback must be used inside UiFeedbackProvider.");
  }
  return ctx;
}
