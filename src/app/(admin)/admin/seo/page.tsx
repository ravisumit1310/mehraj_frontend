"use client";
//Added by Sumit K || 2026-12-06 || Access and SEO update

import { useEffect, useState } from "react";
import { requestAPI } from "@/src/lib/api-client";

type Entry = {
  path: string; title: string; description: string; canonicalPath: string | null;
  imageUrl: string | null; focusKeywords: string | null; indexable: boolean;
  published: boolean; updatedAt?: string | null;
};

const empty: Entry = { path: "", title: "", description: "", canonicalPath: null,
  imageUrl: null, focusKeywords: null, indexable: true, published: false };

export default function SeoPage() {
  const [rows, setRows] = useState<Entry[]>([]);
  const [entry, setEntry] = useState<Entry>(empty);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => setRows(await requestAPI<Entry[]>("/admin/seo"));
  useEffect(() => {
    requestAPI<Entry[]>("/admin/seo")
      .then(setRows)
      .catch(() => setMessage("Could not load SEO metadata."));
  }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await requestAPI("/admin/seo", {
        method: "PUT",
        body: JSON.stringify({ ...entry, path: entry.path.trim(), title: entry.title.trim(),
          description: entry.description.trim(), canonicalPath: entry.canonicalPath?.trim() || null,
          imageUrl: entry.imageUrl?.trim() || null, focusKeywords: entry.focusKeywords?.trim() || null }),
      }, true);
      await load();
      setMessage("Saved. Published metadata appears on the next page request.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const input = "w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm";
  return <div className="space-y-6 p-6 md:p-10">
    <div><h1 className="text-2xl font-semibold">SEO metadata</h1>
      <p className="text-sm text-gray-600">Edit titles, descriptions, canonical paths, and search visibility. Focus keywords guide your writing; they are not added as a meta keywords tag.</p></div>
    {message && <p role="status" className="rounded bg-amber-50 p-3 text-sm">{message}</p>}
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="space-y-2 rounded border bg-white p-4">
        <button type="button" onClick={() => setEntry({ ...empty })} className="w-full rounded bg-emerald-900 px-4 py-2 text-left text-sm font-semibold text-white">New page</button>
        {rows.map(row => <button type="button" key={row.path} onClick={() => setEntry(row)}
          className={`block w-full rounded px-3 py-2 text-left text-sm ${entry.path === row.path ? "bg-emerald-50 font-semibold" : "hover:bg-gray-50"}`}>
          {row.path} <span className="text-xs text-gray-500">{row.published ? "Published" : "Draft"}</span>
        </button>)}
      </aside>
      <form onSubmit={save} className="space-y-4 rounded border bg-white p-5">
        <label className="block space-y-1 text-sm">Page path<input className={input} value={entry.path} onChange={event => setEntry({ ...entry, path: event.target.value })} placeholder="/shop" required /></label>
        <label className="block space-y-1 text-sm">Title<input className={input} value={entry.title} onChange={event => setEntry({ ...entry, title: event.target.value })} maxLength={120} required /></label>
        <label className="block space-y-1 text-sm">Description<textarea className={input} value={entry.description} onChange={event => setEntry({ ...entry, description: event.target.value })} maxLength={300} rows={3} required /></label>
        <label className="block space-y-1 text-sm">Canonical path<input className={input} value={entry.canonicalPath || ""} onChange={event => setEntry({ ...entry, canonicalPath: event.target.value })} placeholder="Use the page path by default" /></label>
        <label className="block space-y-1 text-sm">Social image URL<input className={input} value={entry.imageUrl || ""} onChange={event => setEntry({ ...entry, imageUrl: event.target.value })} placeholder="https://... or /image.jpg" /></label>
        <label className="block space-y-1 text-sm">Focus keywords<input className={input} value={entry.focusKeywords || ""} onChange={event => setEntry({ ...entry, focusKeywords: event.target.value })} placeholder="Editorial guide, separated by commas" /></label>
        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={entry.indexable} onChange={event => setEntry({ ...entry, indexable: event.target.checked })} />Allow search indexing</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={entry.published} onChange={event => setEntry({ ...entry, published: event.target.checked })} />Publish</label>
        </div>
        <div className="flex items-center gap-4"><button disabled={saving} className="rounded bg-emerald-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving..." : "Save metadata"}</button>
          {entry.path.startsWith("/") && <a className="text-sm underline" href={entry.path} target="_blank" rel="noopener noreferrer">Open page</a>}</div>
      </form>
    </div>
  </div>;
}
