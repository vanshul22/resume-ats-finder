import { CheckWorkspace } from "@/components/check/check-workspace";

export default function Home() {
  return (
    <div className="grid gap-8">
      <div className="grid max-w-3xl gap-3">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">See your resume the way screening software does.</h1>
        <p className="max-w-2xl text-lg text-pencil">
          Add your resume and the job you want. You get a score out of 100, the keywords you are missing and the fixes worth the most points.
        </p>
      </div>
      <CheckWorkspace />
    </div>
  );
}
