"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";
import { Picker } from "@/components/picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AI_MODELS } from "@/lib/ai/shared";
import { useSettings } from "@/lib/store";
import { useAi } from "@/lib/use-ai";

export function AiSettings({ trigger }: { trigger?: React.ReactElement }) {
  const [open, setOpen] = useState(false);
  const settings = useSettings();
  const { ready, status } = useAi();
  const model = AI_MODELS.find((m) => m.id === settings.model) ?? AI_MODELS[0];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button variant="ghost" size="lg" className="gap-2" aria-label={`AI settings. Claude is ${ready ? "on" : "off"}.`}>
              <KeyRound />
              <span className="hidden sm:inline">Claude</span>
              <span className={ready ? "size-2 rounded-full bg-approve" : "size-2 rounded-full bg-input"} />
            </Button>
          )
        }
      />
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Claude settings</DialogTitle>
          <DialogDescription>
            Scoring and file reading work without this. Adding a key turns on written review, tailoring, cover letters and a sharper resume reader.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-1.5">
          <Label htmlFor="api-key">Your Claude API key</Label>
          <Input
            id="api-key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            className="h-10"
            placeholder="sk-ant-..."
            value={settings.apiKey}
            onChange={(event) => settings.update({ apiKey: event.target.value.trim() })}
          />
          <p className="text-xs text-muted-foreground">
            Create one at{" "}
            <a href="https://platform.claude.com/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              platform.claude.com
            </a>
            . API use is billed separately from a Claude subscription. The key is sent with each AI request and never stored on the server.
          </p>
        </div>

        {status.serverKey && status.needsAccessCode && !settings.apiKey && (
          <div className="grid gap-1.5">
            <Label htmlFor="access-code">Or enter this site&rsquo;s access code</Label>
            <Input
              id="access-code"
              type="password"
              autoComplete="off"
              className="h-10"
              value={settings.accessCode}
              onChange={(event) => settings.update({ accessCode: event.target.value })}
            />
          </div>
        )}

        <div className="grid gap-1.5">
          <Picker
            label="Model"
            value={settings.model}
            options={AI_MODELS.map((m) => ({ value: m.id, label: m.label }))}
            onChange={(value) => settings.update({ model: value })}
          />
          <p className="text-xs text-muted-foreground">
            {model.hint}. {model.price}.
          </p>
        </div>

        <label className="flex items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-(--pen)"
            checked={settings.rememberKey}
            onChange={(event) => settings.update({ rememberKey: event.target.checked })}
          />
          <span>
            Remember on this device
            <span className="block text-xs text-muted-foreground">Leave this off on a shared computer.</span>
          </span>
        </label>

        <DialogFooter className="-mx-6 -mb-6 px-6">
          {settings.apiKey && (
            <Button variant="ghost" size="lg" onClick={() => settings.update({ apiKey: "" })}>
              Remove key
            </Button>
          )}
          <Button size="lg" onClick={() => setOpen(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
