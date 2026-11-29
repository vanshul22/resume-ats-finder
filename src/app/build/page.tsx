import type { Metadata } from "next";
import { BuildWorkspace } from "@/components/build/build-workspace";

export const metadata: Metadata = { title: "Build" };

export default function BuildPage() {
  return (
    <div className="grid gap-6">
      <div className="grid max-w-2xl gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Build an ATS-friendly resume</h1>
        <p className="text-lg text-pencil">Correct your details, watch the real page take shape, then download it in the format you need.</p>
      </div>
      <BuildWorkspace />
    </div>
  );
}
