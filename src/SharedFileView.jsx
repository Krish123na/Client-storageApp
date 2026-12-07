import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FaDownload, FaRegClock, FaFileAlt } from "react-icons/fa";
import { BASE_URL } from "./config";
import {
  formatFileSize,
  formatTimestamp,
  getPreviewCategory,
} from "./utils/formatters";

function SharedFileView() {
  const { token } = useParams();
  const [fileInfo, setFileInfo] = useState(null);
  const [pdfBlobUrl, setPdfBlobUrl] = useState("");
  const [textContent, setTextContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const contentUrl = `${BASE_URL}/share/${token}/content`;
  const downloadUrl = `${BASE_URL}/share/${token}/content?action=download`;

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    async function fetchSharedFile() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${BASE_URL}/share/${token}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "This share link is unavailable.");
        }
        if (!active) return;
        setFileInfo(data);

        const category = getPreviewCategory(data.name);
        if (category === "pdf") {
          const fileRes = await fetch(contentUrl);
          if (fileRes.ok) {
            const blob = await fileRes.blob();
            objectUrl = URL.createObjectURL(
              new Blob([blob], { type: "application/pdf" })
            );
            if (active) setPdfBlobUrl(objectUrl);
          }
        } else if (category === "text") {
          const fileRes = await fetch(contentUrl);
          if (fileRes.ok) {
            const txt = await fileRes.text();
            if (active) setTextContent(txt);
          }
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchSharedFile();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [token, contentUrl]);

  if (loading) {
    return (
      <div style={{ padding: "60px 20px", textAlign: "center", color: "#4b5563" }}>
        Loading shared file...
      </div>
    );
  }

  if (error || !fileInfo) {
    return (
      <div
        style={{
          maxWidth: "460px",
          margin: "80px auto",
          padding: "28px",
          borderRadius: "12px",
          border: "1px solid #e5e7eb",
          textAlign: "center",
          backgroundColor: "#ffffff",
        }}
      >
        <h2 style={{ margin: "0 0 10px", color: "#dc2626", fontSize: "20px" }}>
          Link Expired or Unavailable
        </h2>
        <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "20px" }}>
          {error}
        </p>
        <Link
          to="/"
          style={{
            display: "inline-block",
            padding: "9px 18px",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            borderRadius: "8px",
            textDecoration: "none",
            fontSize: "14px",
          }}
        >
          Go to StorageApp
        </Link>
      </div>
    );
  }

  const category = getPreviewCategory(fileInfo.name);
  const sizeLabel = formatFileSize(fileInfo.size);

  return (
    <div style={{ maxWidth: "900px", margin: "32px auto", padding: "0 16px" }}>
      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "20px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            paddingBottom: "16px",
            borderBottom: "1px solid #e5e7eb",
            marginBottom: "20px",
          }}
        >
          <div>
            <h2
              style={{
                margin: "0 0 6px",
                fontSize: "19px",
                wordBreak: "break-word",
              }}
            >
              {fileInfo.name}
            </h2>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                fontSize: "13px",
                color: "#6b7280",
                flexWrap: "wrap",
              }}
            >
              {sizeLabel && <span>{sizeLabel}</span>}
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  color: "#b45309",
                  backgroundColor: "#fef3c7",
                  padding: "2px 8px",
                  borderRadius: "999px",
                  fontSize: "12px",
                }}
              >
                <FaRegClock /> Expires {formatTimestamp(fileInfo.expiresAt)}
              </span>
            </div>
          </div>

          <a
            href={downloadUrl}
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
            <FaDownload /> Download
          </a>
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          {category === "image" && (
            <img
              src={contentUrl}
              alt={fileInfo.name}
              style={{
                maxWidth: "100%",
                maxHeight: "70vh",
                objectFit: "contain",
                borderRadius: "8px",
              }}
            />
          )}

          {category === "video" && (
            <video
              src={contentUrl}
              controls
              style={{
                maxWidth: "100%",
                maxHeight: "70vh",
                borderRadius: "8px",
                backgroundColor: "#000",
              }}
            />
          )}

          {category === "audio" && (
            <audio src={contentUrl} controls style={{ width: "100%" }} />
          )}

          {category === "pdf" && pdfBlobUrl && (
            <iframe
              src={pdfBlobUrl}
              title={fileInfo.name}
              style={{
                width: "100%",
                height: "72vh",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
            />
          )}

          {category === "text" && (
            <pre
              style={{
                width: "100%",
                maxHeight: "68vh",
                overflow: "auto",
                backgroundColor: "#0f172a",
                color: "#e2e8f0",
                padding: "16px",
                borderRadius: "8px",
                fontSize: "13px",
              }}
            >
              {textContent}
            </pre>
          )}

          {category === "other" && (
            <div style={{ padding: "36px 16px", textAlign: "center" }}>
              <FaFileAlt
                style={{
                  fontSize: "40px",
                  color: "#9ca3af",
                  marginBottom: "10px",
                }}
              />
              <p style={{ color: "#6b7280", fontSize: "14px", margin: 0 }}>
                Click <strong>Download</strong> above to save this file.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SharedFileView;
