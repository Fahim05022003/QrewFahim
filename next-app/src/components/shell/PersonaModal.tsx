"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useUiFeedback } from "@/components/providers/UiFeedbackProvider";

export function usePersonaModal() {
  const router = useRouter();
  const { mutate } = useQrewStore();
  const { openModal, closeModal } = useUiFeedback();

  return () => {
    const switchPersona = (userId: string, targetPath: string) => {
      mutate((s) => s.setCurrentUser(userId));
      closeModal();
      router.push(targetPath);
    };

    openModal({
      title: "1-Click Persona Login",
      body: (
        <>
          <p style={{ fontSize: "13.5px", color: "var(--color-text-muted)", marginBottom: "20px" }}>
            Select any persona to jump directly into their contextual workspace experience.
          </p>
          <div
            className="personas-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "14px",
            }}
          >
            {/* Persona 1 */}
            <div
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="persona-avatar" style={{ backgroundColor: "var(--color-accent)", width: "38px", height: "38px", fontSize: "15px" }}>
                  S
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--color-text-primary)" }}>Sakib</div>
                  <span className="persona-role-badge badge-role platform" style={{ fontSize: "10px" }}>
                    Platform Owner
                  </span>
                </div>
              </div>
              <p style={{ fontSize: "12px", color: "var(--color-text-muted)", margin: 0, lineHeight: 1.4 }}>
                Global infrastructure, tenants CRUD, platform audit visibility.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => switchPersona("usr_sakib", "/platform/overview")}
                style={{ marginTop: "auto", width: "100%" }}
              >
                Enter as Platform Owner
              </button>
            </div>

            {/* Persona 2 */}
            <div
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="persona-avatar" style={{ backgroundColor: "var(--color-warning)", width: "38px", height: "38px", fontSize: "15px" }}>
                  R
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--color-text-primary)" }}>Rafiqul Islam</div>
                  <span className="persona-role-badge badge-role tenant" style={{ fontSize: "10px" }}>
                    Tenant Admin
                  </span>
                </div>
              </div>
              <p style={{ fontSize: "12px", color: "var(--color-text-muted)", margin: 0, lineHeight: 1.4 }}>
                SST organization, branch offices CRUD, member pool.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => switchPersona("usr_rafiq", "/tenant/overview?id=ten_sst")}
                style={{ marginTop: "auto", width: "100%" }}
              >
                Enter as Tenant Admin
              </button>
            </div>

            {/* Persona 3 */}
            <div
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="persona-avatar" style={{ backgroundColor: "var(--color-info)", width: "38px", height: "38px", fontSize: "15px" }}>
                  J
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--color-text-primary)" }}>Jack Rahman</div>
                  <span className="persona-role-badge badge-role office" style={{ fontSize: "10px" }}>
                    Office Supervisor
                  </span>
                </div>
              </div>
              <p style={{ fontSize: "12px", color: "var(--color-text-muted)", margin: 0, lineHeight: 1.4 }}>
                Chittagong Port Office, departments, and on-site staff deployment.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => switchPersona("usr_jack", "/office/dashboard?tenantId=ten_sst&officeId=off_ctg_port")}
                style={{ marginTop: "auto", width: "100%" }}
              >
                Enter as Office Admin
              </button>
            </div>

            {/* Persona 4 */}
            <div
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="persona-avatar" style={{ backgroundColor: "var(--color-text-muted)", width: "38px", height: "38px", fontSize: "15px" }}>
                  N
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--color-text-primary)" }}>Nusrat Jahan</div>
                  <span
                    className="persona-role-badge"
                    style={{
                      background: "#EFECE6",
                      color: "var(--color-text-primary)",
                      border: "1px solid var(--color-border)",
                      fontSize: "10px",
                    }}
                  >
                    Office Staff
                  </span>
                </div>
              </div>
              <p style={{ fontSize: "12px", color: "var(--color-text-muted)", margin: 0, lineHeight: 1.4 }}>
                Chittagong Port member, daily operational duties &amp; personal tasks.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => switchPersona("usr_nusrat", "/member/overview?userId=usr_nusrat")}
                style={{ marginTop: "auto", width: "100%" }}
              >
                Enter as Member
              </button>
            </div>
          </div>
        </>
      ),
      footer: (
        <button type="button" className="btn btn-secondary" onClick={closeModal}>
          Close
        </button>
      ),
    });
  };
}
