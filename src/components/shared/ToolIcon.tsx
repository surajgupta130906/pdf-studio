import type { PDFTool } from "@/types/tools";

interface ToolIconProps {
  tool: PDFTool;
  className?: string;
}

/**
 * Custom lightweight SVG illustrations depicting each PDF workflow:
 * - merge: two overlapping documents converging into one unified sheet
 * - split: one document separating into distinct extracted pages
 * - organize: sortable thumbnail grid with clean page cards
 */
export function ToolIcon({ tool, className = "h-8 w-8" }: ToolIconProps) {
  if (tool === "merge") {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <rect
          x="5"
          y="6"
          width="14"
          height="18"
          rx="2.5"
          fill="#FFFFFF"
          stroke="#E5323E"
          strokeWidth="2"
        />
        <rect
          x="17"
          y="12"
          width="14"
          height="18"
          rx="2.5"
          fill="#E5323E"
          fillOpacity="0.14"
          stroke="#E5323E"
          strokeWidth="2"
        />
        <path
          d="M9 12H15M9 16H13"
          stroke="#E5323E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M24 18V24M21 21H27"
          stroke="#E5323E"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (tool === "split") {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <rect
          x="4.5"
          y="8"
          width="11"
          height="20"
          rx="2.2"
          fill="#FFFFFF"
          stroke="#EA780C"
          strokeWidth="2"
        />
        <rect
          x="20.5"
          y="8"
          width="11"
          height="20"
          rx="2.2"
          fill="#EA780C"
          fillOpacity="0.14"
          stroke="#EA780C"
          strokeWidth="2"
        />
        <path
          d="M18 5.5V30.5"
          stroke="#EA780C"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="2.5 3"
        />
        <path
          d="M8 14H12M8 18H11"
          stroke="#EA780C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M24 14H28M24 18H27"
          stroke="#EA780C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="5"
        y="5"
        width="11"
        height="11.5"
        rx="2.2"
        fill="#FFFFFF"
        stroke="#356AE6"
        strokeWidth="2"
      />
      <rect
        x="20"
        y="5"
        width="11"
        height="11.5"
        rx="2.2"
        fill="#356AE6"
        fillOpacity="0.16"
        stroke="#356AE6"
        strokeWidth="2"
      />
      <rect
        x="5"
        y="19.5"
        width="11"
        height="11.5"
        rx="2.2"
        fill="#356AE6"
        fillOpacity="0.16"
        stroke="#356AE6"
        strokeWidth="2"
      />
      <rect
        x="20"
        y="19.5"
        width="11"
        height="11.5"
        rx="2.2"
        fill="#FFFFFF"
        stroke="#356AE6"
        strokeWidth="2"
        strokeDasharray="2.5 2.2"
      />
      <path
        d="M23.2 25.2H27.8M25.5 22.9V27.5"
        stroke="#356AE6"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
