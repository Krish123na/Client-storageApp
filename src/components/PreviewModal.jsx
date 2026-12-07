import { useEffect, useState } from "react";
import { FaTimes, FaDownload, FaShareAlt, FaFileAlt } from "react-icons/fa";
import {
  formatFileSize,
  formatTimestamp,
  getPreviewCategory,
} from "../utils/formatters";

function PreviewModal({ file, onClose, onShare, BASE_URL }) {
  const category = getPreviewCategory(file.name);
  const [blobUrl, setBlobUrl] = useState("");
  const [textContent, setTextContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    let createdObjectUrl = "";

    async function loadPreview() {
      setError("");
      setBlobUrl("");
      setTextContent("");

      // Images & Video/Audio stored on Cloudinary stream directly from CDN
      if (
        (category === "image" || category === "video" || category === "audio") &&
        file.cloudinaryUrl
      ) {
        setBlobUrl(file.cloudinaryUrl);
        return;
      }

      if (category === "other") return;

      setLoading(true);
      try {
        const response = await fetch(`${BASE_URL}/file/${file.id}`, {
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error("Could not load file preview");
        }

        if (category === "text") {
          const txt = await response.text();
          if (active) setTextContent(txt);
        } else {
          const rawBlob = await response.blob();
          const finalBlob =
            category === "pdf"
              ? new Blob([rawBlob], { type: "application/pdf" })
              : rawBlob;
          createdObjectUrl = URL.createObjectURL(finalBlob);
          if (active) setBlobUrl(createdObjectUrl);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPreview();

    return () => {
      active = false;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [file, category, BASE_URL]);

  const sizeLabel = formatFileSize(file.size);
  const dateLabel = formatTimestamp(file.createdAt);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.82)",
        display: "flex",
        flexDirection: "column",
        zIndex: 1900,
      }}
    >
      {/* Top Toolbar */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 20px",
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          color: "#f8fafc",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontWeight: 600,
              fontSize: "15px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {file.name}
          </div>
          <div style={{ fontSize: "12px", color: "#94a3b8" }}>
            {[sizeLabel, dateLabel].filter(Boolean).join(" • ")}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {onShare && (
            <button
              type="button"
              onClick={() => onShare(file)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 12px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.2)",
                backgroundColor: "transparent",
                color: "#f8fafc",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              <FaShareAlt /> Share
            </button>
          )}
          <a
            href={`${BASE_URL}/file/${file.id}?action=download`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 12px",
              borderRadius: "6px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              textDecoration: "none",
              fontSize: "13px",
              fontWeight: 500,
            }}
          >
            <FaDownload /> Download
          </a>
          <button
            type="button"
            onClick={onClose}
            title="Close (Esc)"
            style={{
              background: "none",
              border: "none",
              color: "#cbd5e1",
              fontSize: "20px",
              cursor: "pointer",
              padding: "4px 8px",
            }}
          >
            <FaTimes />
          </button>
        </div>
      </div>

      {/* Preview Body */}
      <div
        onClick={onClose}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          overflow: "auto",
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: "1000px",
            width:
              category === "pdf" || category === "text" ? "100%" : "auto",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {loading && (
            <div style={{ color: "#f8fafc", fontSize: "15px" }}>
              Loading preview...
            </div>
          )}

          {!loading && error && (
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "24px",
                borderRadius: "12px",
                textAlign: "center",
              }}
            >
              <p style={{ color: "#dc2626", marginBottom: "14px" }}>{error}</p>
              <a
                href={`${BASE_URL}/file/${file.id}?action=download`}
                style={{
                  padding: "9px 16px",
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontSize: "14px",
                }}
              >
                Download Instead
              </a>
            </div>
          )}

          {!loading && !error && category === "image" && blobUrl && (
            <img
              src={blobUrl}
              alt={file.name}
              style={{
                maxWidth: "90vw",
                maxHeight: "80vh",
                objectFit: "contain",
                borderRadius: "8px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
              }}
            />
          )}

          {!loading && !error && category === "video" && blobUrl && (
            <video
              src={blobUrl}
              controls
              autoPlay
              style={{
                maxWidth: "90vw",
                maxHeight: "80vh",
                borderRadius: "8px",
                backgroundColor: "#000",
              }}
            />
          )}

          {!loading && !error && category === "audio" && blobUrl && (
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "28px",
                borderRadius: "12px",
                width: "360px",
                maxWidth: "90vw",
                textAlign: "center",
              }}
            >
              <p style={{ fontWeight: 600, marginBottom: "16px" }}>
                {file.name}
              </p>
              <audio src={blobUrl} controls autoPlay style={{ width: "100%" }} />
            </div>
          )}

          {!loading && !error && category === "pdf" && blobUrl && (
            <iframe
              src={blobUrl}
              title={file.name}
              style={{
                width: "100%",
                height: "80vh",
                border: "none",
                borderRadius: "8px",
                backgroundColor: "#ffffff",
              }}
            />
          )}

          {!loading && !error && category === "text" && (
            <pre
              style={{
                width: "100%",
                maxHeight: "78vh",
                overflow: "auto",
                backgroundColor: "#0f172a",
                color: "#e2e8f0",
                padding: "20px",
                borderRadius: "8px",
                fontSize: "13px",
                lineHeight: 1.5,
                margin: 0,
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              {textContent}
            </pre>
          )}

          {!loading && !error && category === "other" && (
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "32px",
                borderRadius: "12px",
                textAlign: "center",
                maxWidth: "400px",
              }}
            >
              <FaFileAlt
                style={{
                  fontSize: "44px",
                  color: "#64748b",
                  marginBottom: "12px",
                }}
              />
              <h4 style={{ margin: "0 0 8px", wordBreak: "break-word" }}>
                {file.name}
              </h4>
              <p
                style={{
                  fontSize: "13px",
                  color: "#64748b",
                  marginBottom: "20px",
                }}
              >
                Inline preview is not supported for this file format.
              </p>
              <a
                href={`${BASE_URL}/file/${file.id}?action=download`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 18px",
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: "14px",
                }}
              >
                <FaDownload /> Download File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PreviewModal;
