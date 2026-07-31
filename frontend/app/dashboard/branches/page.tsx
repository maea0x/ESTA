'use client';
import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
type Branch = { id: string; name: string; code: string; isDefault: boolean; isActive: boolean };
type Organization = { name: string; slug: string; branches: Branch[]; _count: { users: number } };

// Custom Hook for managing organization and branches data
function useOrganization() {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${api}/organization/me`, { credentials: 'include' });
      if (!response.ok) throw new Error('تعذر تحميل بيانات المؤسسة');
      setOrganization(await response.json());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  const createBranch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch(`${api}/organization/branches`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) {
      setMessage(Array.isArray(data.message) ? data.message.join(', ') : data.message);
      return;
    }
    event.currentTarget.reset();
    setMessage('تم إنشاء الفرع بنجاح.');
    await load(); // Reload organization data to show the new branch
  };

  useEffect(() => { load(); }, []);

  return { organization, message, loading, createBranch };
}

export default function BranchesPage() {
  const { organization, message, loading, createBranch } = useOrganization();
  return <main className="min-h-screen bg-[#08111f] p-6 text-slate-100"><section className="mx-auto max-w-4xl"><Link href="/dashboard" className="text-sm text-cyan-300">← العودة إلى لوحة التحكم</Link><h1 className="mt-5 text-3xl font-bold">الفروع</h1><p className="mt-2 text-slate-400">{loading ? 'جارٍ التحميل…' : organization ? `${organization.name} · ${organization._count.users} مستخدمين` : 'تعذر تحميل البيانات'}</p><div className="mt-8 grid gap-6 md:grid-cols-2"><form onSubmit={createBranch} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"><h2 className="font-bold">إنشاء فرع</h2><label className="block text-sm">اسم الفرع<input required name="name" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2" /></label><label className="block text-sm">رمز الفرع<input required name="code" pattern="[A-Z0-9-]{2,16}" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2" placeholder="CAI-HQ" /></label><button className="w-full rounded-lg bg-cyan-300 p-2 font-bold text-slate-950">إنشاء الفرع</button>{message && <p className="text-sm text-amber-300">{message}</p>}</form><section className="rounded-2xl border border-slate-800 bg-slate-900"><h2 className="border-b border-slate-800 p-5 font-bold">الفروع الحالية</h2><div className="divide-y divide-slate-800">{organization?.branches.map(branch => <article key={branch.id} className="p-4"><strong>{branch.name}</strong><span className="mr-3 text-sm text-cyan-300">{branch.code}</span>{branch.isDefault && <span className="mr-2 rounded bg-slate-800 px-2 py-1 text-xs">رئيسي</span>}</article>)}</div></section></div></section></main>;
}
