import { ImageResponse } from "next/og";

export const alt = "Stanomer — Operating System for Real Estate Agencies & Property Management";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0E3152 0%, #1B5888 60%, #12406A 100%)",
          color: "#FFFFFF",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#1B5888",
                fontSize: "28px",
                fontWeight: 800,
              }}
            >
              S
            </div>
            <span style={{ fontSize: "34px", fontWeight: 800, letterSpacing: "-0.02em" }}>
              Stanomer
            </span>
          </div>
          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.25)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#E5EEF6",
            }}
          >
            stanomer.online
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
            }}
          >
            Oglasi i portali, upravljanje zakupom ili oba.
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#D8E7F5",
              fontWeight: 500,
            }}
          >
            Jedan sistem za celu vašu agenciju za nekretnine.
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          {[
            "4zida & Halo Oglasi XML",
            "CRM & Upiti",
            "EUR / RSD Kirije i Računi",
            "EOP & ZSPNFT AML",
            "Web + iOS & Android",
          ].map((label) => (
            <div
              key={label}
              style={{
                padding: "10px 18px",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.22)",
                fontSize: "19px",
                fontWeight: 600,
                color: "#FFFFFF",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
