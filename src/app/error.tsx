"use client";

import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/lib/store";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const clear = useWorkspace((s) => s.reset);
  return (
    <div role="alert" className="sheet grid max-w-xl gap-4 p-6">
      <h1 className="text-2xl font-bold">This page stopped working</h1>
      <p className="text-pencil">Try again. If it keeps happening, clear the loaded resume and upload it once more.</p>
      <div className="flex gap-3">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <Button
          size="lg"
          variant="outline"
          onClick={() => {
            clear();
            reset();
          }}
        >
          Clear and restart
        </Button>
      </div>
    </div>
  );
}
