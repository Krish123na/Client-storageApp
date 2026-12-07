import { useState } from "react";
import { FaTimes, FaCopy, FaCheck, FaShareAlt, FaRegClock } from "react-icons/fa";
import { formatTimestamp } from "../utils/formatters";

const EXPIRY_OPTIONS = [
  { label: "Expires in 1 hour", hours: 1 },
  { label: "Expires in 5 hours", hours: 5 },
  { label: "Expires in 24 hours", hours: 24 },
  { label: "Expires in 7 days", hours: 168 },
];

function ShareModal({ file, onClose, BASE_URL }) {
  const [expiresInHours, setExpiresInHours] = useState(24);
  const [shareUrl, setShareUrl] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerateAndCopy() {
    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const response = await fetch(`${BASE_URL}/share/${file.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ expiresInHours }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate share link");
      }

      const fullLink = `${window.location.origin}/share/${data.token}`;
      setShareUrl(fullLink);
      setExpiresAt(data.expiresAt);

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyExisting() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (_) {
      // Fallback handled by manual selection
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "440px",
          padding: "22px",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <FaShareAlt style={{ color: "#2563eb" }} />
            <h3 style={{ margin: 0, fontSize: "18px", color: "#111827" }}>
              Share File
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "18px",
              color: "#6b7280",
            }}
          >
            <FaTimes />
          </button>
        </div>

        <p
          style={{
            margin: "0 0 16px",
            fontSize: "14px",
            color: "#4b5563",
            wordBreak: "break-word",
          }}
        >
          Create a temporary public link for <strong>{file.name}</strong>
        </p>

        <label
          style={{
            display: "block",
            fontSize: "13px",
            fontWeight: 600,
            color: "#374151",
            marginBottom: "8px",
          }}
        >
          Link Expiration
        </label>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
            marginBottom: "18px",
          }}
        >
          {EXPIRY_OPTIONS.map((opt) => {
            const active = expiresInHours === opt.hours;
            return (
              <button
                key={opt.hours}
                type="button"
                onClick={() => {
                  setExpiresInHours(opt.hours);
                  setShareUrl("");
                  setCopied(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  padding: "10px 8px",
                  fontSize: "13px",
                  fontWeight: active ? 600 : 500,
                  borderRadius: "8px",
                  cursor: "pointer",
                  border: active ? "2px solid #2563eb" : "1px solid #d1d5db",
                  backgroundColor: active ? "#eff6ff" : "#f9fafb",
                  color: active ? "#1d4ed8" : "#374151",
                }}
              >
                <FaRegClock />
                {opt.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div
            style={{
              backgroundColor: "#fef2f2",
              color: "#dc2626",
              padding: "10px",
              borderRadius: "8px",
              fontSize: "13px",
              marginBottom: "14px",
            }}
          >
            {error}
          </div>
        )}

        {!shareUrl ? (
          <button
            type="button"
            onClick={handleGenerateAndCopy}
            disabled={loading}
            style={{
              width: "100%",
              padding: "11px 16px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Generating Link..." : "Generate & Copy Share Link"}
          </button>
        ) : (
          <div>
            <div
              style={{
                display: "flex",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                style={{
                  flex: 1,
                  padding: "9px 10px",
                  fontSize: "13px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  backgroundColor: "#f9fafb",
                  color: "#111827",
                }}
              />
              <button
                type="button"
                onClick={handleCopyExisting}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "9px 14px",
                  backgroundColor: copied ? "#16a34a" : "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {copied ? <FaCheck /> : <FaCopy />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            {expiresAt && (
              <p
                style={{
                  margin: 0,
                  fontSize: "12px",
                  color: "#6b7280",
                }}
              >
                Valid until {formatTimestamp(expiresAt)}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ShareModal;
