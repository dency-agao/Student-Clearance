import { useEffect } from "react";
import { X } from "lucide-react";
import clsx from "../../utils/clsx.js";

const SIZES = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };

const Modal = ({ open, onClose, title, children, size = "md", footer }) => {
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 backdrop-blur-sm"
        style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={clsx(
          "relative rounded-2xl w-full flex flex-col max-h-[90vh]",
          SIZES[size]
        )}
        style={{
          backgroundColor: "#FFFFFF",
          boxShadow: "0 20px 40px rgba(61,48,37,0.15)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: "1px solid #E5D9CA" }}
        >
          <h2 className="text-lg font-semibold" style={{ color: "#3D3025" }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "#887B6D" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F7F3ED")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5" style={{ scrollbarWidth: "thin" }}>
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div
            className="shrink-0 px-6 py-4 flex items-center justify-end gap-3"
            style={{ borderTop: "1px solid #E5D9CA" }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
