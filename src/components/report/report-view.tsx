"use client";

import { PencilLine } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Report, Target } from "@/lib/ats/types";
import type { ResumeFile } from "@/lib/extract/types";
import { cn } from "@/lib/utils";
import { AiReviewPanel } from "./ai-review";
import { FixList } from "./fix-list";
import { KeywordBoard } from "./keyword-board";
import { MarkedResume } from "./marked-resume";
import { ParserView } from "./parser-view";
import { ScoreSummary } from "./score-summary";

const TABS = [
  ["fixes", "What to fix"],
  ["keywords", "Keywords"],
  ["marked", "Marked resume"],
  ["parser", "What software reads"],
  ["claude", "Claude review"],
] as const;

export function ReportView({ report, file, target }: { report: Report; file: ResumeFile; target: Target }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="grid gap-3">
        <ScoreSummary report={report} />
        <Link href="/build" className={cn(buttonVariants({ size: "lg" }), "h-11 text-base")}>
          <PencilLine /> Fix it and download
        </Link>
      </div>

      <Tabs defaultValue="fixes" className="sheet min-w-0 gap-0">
        <div className="overflow-x-auto border-b border-rule px-3 sm:px-5">
          <TabsList variant="line" className="gap-2 group-data-horizontal/tabs:h-12">
            {TABS.map(([value, label]) => (
              <TabsTrigger key={value} value={value} className="px-2 group-data-horizontal/tabs:after:bottom-[-3px] after:bg-pen">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <div className="p-5 sm:p-7">
          <TabsContent value="fixes">
            <FixList report={report} />
          </TabsContent>
          <TabsContent value="keywords">
            <KeywordBoard report={report} />
          </TabsContent>
          <TabsContent value="marked">
            <MarkedResume text={file.text} report={report} />
          </TabsContent>
          <TabsContent value="parser">
            <ParserView file={file} />
          </TabsContent>
          <TabsContent value="claude">
            <AiReviewPanel text={file.text} report={report} target={target} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
