import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-20">
      <h1 className="heading text-4xl">There&apos;s nothing at this address</h1>
      <p className="mt-3 text-muted">If you followed a link to a report, check that all of it was copied.</p>
      <Link href="/" className="button button-primary mt-6">
        Check my setup
      </Link>
    </div>
  );
}
