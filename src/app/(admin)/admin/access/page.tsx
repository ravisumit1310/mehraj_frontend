"use client";
//Added by Sumit K || 2026-12-06 || Access and SEO update

import { useCallback, useEffect, useState } from "react";
import { requestAPI } from "@/src/lib/api-client";

type Group = { id: number; code: string; name: string };
type Page = { id: number; path: string; label: string };
type User = { id: number; name: string; email: string; group_id: number | null; group_code: string | null };
type Permission = { permission_code: string };
type PageGrant = { group_id: number; page_id: number };
type PermissionGrant = { group_id: number; permission_code: string };
type Snapshot = {
  users: User[]; groups: Group[]; pages: Page[]; permissions: Permission[];
  pageGrants: PageGrant[]; permissionGrants: PermissionGrant[];
};

export default function AccessPage() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [groupId, setGroupId] = useState<number>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newGroupCode, setNewGroupCode] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [newPagePath, setNewPagePath] = useState("");
  const [newPageLabel, setNewPageLabel] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const snapshot = await requestAPI<Snapshot>("/admin/access");
    setData(snapshot);
    setGroupId(current => current || snapshot.groups.find(group => group.code !== "ADMIN")?.id || 0);
  }, []);

  useEffect(() => {
    requestAPI<Snapshot>("/admin/access")
      .then(snapshot => {
        setData(snapshot);
        setGroupId(current => current || snapshot.groups.find(group => group.code !== "ADMIN")?.id || 0);
      })
      .catch(() => setMessage("Could not load access data."));
  }, []);

  const save = async (url: string, method: "POST" | "PUT", body: object) => {
    try {
      setMessage("");
      await requestAPI(url, { method, body: JSON.stringify(body) }, true);
      await load();
      setMessage("Saved.");
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
      return false;
    }
  };

  const selected = data?.groups.find(group => group.id === groupId);
  const input = "rounded border border-gray-300 bg-white px-3 py-2 text-sm";
  const button = "rounded bg-emerald-900 px-4 py-2 text-sm font-semibold text-white";

  return <div className="space-y-8 p-6 md:p-10">
    <div><h1 className="text-2xl font-semibold">Users and access</h1><p className="text-sm text-gray-600">The server checks each group on every request. ADMIN has full access.</p></div>
    {message && <p role="status" className="rounded bg-amber-50 p-3 text-sm">{message}</p>}

    <section className="space-y-3 rounded border bg-white p-5">
      <h2 className="text-lg font-semibold">Create user</h2>
      <form className="flex flex-wrap gap-3" onSubmit={event => {
        event.preventDefault();
        save("/admin/access/users", "POST", { name, email, password, groupId }).then(saved => {
          if (saved) { setName(""); setEmail(""); setPassword(""); }
        });
      }}>
        <input className={input} aria-label="Name" placeholder="Name" value={name} onChange={event => setName(event.target.value)} required />
        <input className={input} aria-label="Email" placeholder="Email" type="email" value={email} onChange={event => setEmail(event.target.value)} required />
        <input className={input} aria-label="Password" placeholder="Password (12+ characters)" type="password" minLength={12} value={password} onChange={event => setPassword(event.target.value)} required />
        <select className={input} aria-label="Group" value={groupId} onChange={event => setGroupId(Number(event.target.value))} required>
          <option value={0}>Choose group</option>{data?.groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
        </select>
        <button className={button}>Create</button>
      </form>
    </section>

    <section className="space-y-3 rounded border bg-white p-5">
      <h2 className="text-lg font-semibold">Existing users</h2>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Group</th></tr></thead><tbody>
        {data?.users.map(user => <tr key={user.id} className="border-t"><td className="p-2">{user.name}</td><td className="p-2">{user.email}</td><td className="p-2">
          <select className={input} aria-label={`Group for ${user.email}`} value={user.group_id || 0} onChange={event => save(`/admin/access/users/${user.id}/group`, "PUT", { groupId: Number(event.target.value) })}>
            <option value={0} disabled>Unassigned</option>{data.groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
          </select>
        </td></tr>)}
      </tbody></table></div>
    </section>

    <section className="space-y-4 rounded border bg-white p-5">
      <h2 className="text-lg font-semibold">Groups and page access</h2>
      <form className="flex flex-wrap gap-3" onSubmit={event => { event.preventDefault(); save("/admin/access/groups", "POST", { code: newGroupCode, name: newGroupName }); }}>
        <input className={input} aria-label="Group code" placeholder="GROUP_CODE" value={newGroupCode} onChange={event => setNewGroupCode(event.target.value.toUpperCase())} required />
        <input className={input} aria-label="Group name" placeholder="Group name" value={newGroupName} onChange={event => setNewGroupName(event.target.value)} required />
        <button className={button}>Add group</button>
      </form>
      <form className="flex flex-wrap gap-3" onSubmit={event => { event.preventDefault(); save("/admin/access/pages", "POST", { path: newPagePath, label: newPageLabel }); }}>
        <input className={input} aria-label="Page path" placeholder="/admin/page" value={newPagePath} onChange={event => setNewPagePath(event.target.value)} required />
        <input className={input} aria-label="Page label" placeholder="Page label" value={newPageLabel} onChange={event => setNewPageLabel(event.target.value)} required />
        <button className={button}>Add page</button>
      </form>
      <select className={input} aria-label="Edit group access" value={groupId} onChange={event => setGroupId(Number(event.target.value))}>
        {data?.groups.filter(group => group.code !== "ADMIN").map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
      </select>
      {selected && selected.code !== "ADMIN" && <div className="grid gap-6 md:grid-cols-2">
        <div><h3 className="mb-2 font-semibold">Visible pages</h3>{data?.pages.filter(page => !["/admin/access", "/admin/seo"].includes(page.path)).map(page => <label key={page.id} className="flex gap-2 py-1 text-sm">
          <input type="checkbox" checked={data.pageGrants.some(grant => grant.group_id === groupId && grant.page_id === page.id)} onChange={event => save(`/admin/access/groups/${groupId}/pages/${page.id}`, "PUT", { allowed: event.target.checked })} />
          {page.label} <span className="text-gray-500">{page.path}</span>
        </label>)}</div>
        <div><h3 className="mb-2 font-semibold">API permissions</h3>{data?.permissions.map(permission => <label key={permission.permission_code} className="flex gap-2 py-1 text-sm">
          <input type="checkbox" checked={data.permissionGrants.some(grant => grant.group_id === groupId && grant.permission_code === permission.permission_code)} onChange={event => save(`/admin/access/groups/${groupId}/permissions/${permission.permission_code}`, "PUT", { allowed: event.target.checked })} />
          {permission.permission_code}
        </label>)}</div>
      </div>}
    </section>
  </div>;
}
