import type { Metadata } from "next";
import { ToolPageShell } from "@/components/tools/ToolPageShell";

export const metadata: Metadata = {
  title: "Organize PDF",
  description:
    "Rearrange, rotate, insert and remove PDF pages visually directly in your browser.",
};

export default function OrganizePdfPage() {
  return <ToolPageShell toolId="organize" />;
}
