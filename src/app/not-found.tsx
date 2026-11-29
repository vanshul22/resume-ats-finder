import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid max-w-xl gap-3">
      <h1 className="text-3xl font-extrabold">This page does not exist</h1>
      <p>
        <Link href="/" className="text-pen underline underline-offset-4">
          Go to the resume checker
        </Link>
      </p>
    </div>
  );
}
