"use client";

import { useState } from "react";

export function Share({ url, text }: { url: string; text: string }) {
  const [status, setStatus] = useState("");
  const copy = () =>
    navigator.clipboard.writeText(url).then(
      () => setStatus("Link copied"),
      () => setStatus("Copy didn't work. Use the address bar instead."),
    );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={copy} className="button button-primary">
        Copy link
      </button>
      <a
        className="button button-quiet"
        target="_blank"
        rel="noopener"
        href={`https://x.com/intent/post?${new URLSearchParams({ text, url })}`}
      >
        Post on X
      </a>
      <span role="status" className="text-sm font-medium">
        {status}
      </span>
    </div>
  );
}
