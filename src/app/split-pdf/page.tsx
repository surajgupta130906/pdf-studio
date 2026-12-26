import type { Metadata } from "next";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "Split PDF",
  description:
    "Extract specific pages or divide your PDF into separate documents directly in your browser.",
};

export default function SplitPdfPage() {
  return <ToolPageShell toolId="split" />;
}
