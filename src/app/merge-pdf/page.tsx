import type { Metadata } from "next";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "Merge PDF",
  description:
    "Combine multiple PDF documents in your preferred order directly in your browser.",
};

export default function MergePdfPage() {
  return <ToolPageShell toolId="merge" />;
}
