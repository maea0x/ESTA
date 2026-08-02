'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
type User = { firstName: string; organization: { name: string }; roles: string[] };
export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => { const saved = localStorage.getItem('esta_user'); if (saved) setUser(JSON.parse(saved)); }, []);
  return (
    <main className="min-h-screen bg-[#08111f] p-6 text-slate-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs tracking-widest text-cyan-300">ESTA ENTERPRISE</p>
          <h1 className="mt-1 text-2xl font-bold">{user?.organization.name ?? 'لوحة التحكم'}</h1>
        </div>
        <Link className="rounded-lg border border-slate-600 px-4 py-2 text-sm" href="/">تبديل الحساب</Link>
      </header>
      <section className="mx-auto mt-10 max-w-6xl">
        <p className="text-slate-400">مرحبًا {user?.firstName ?? 'بك'}، هذه نقطة انطلاق مساحة العمل.</p>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          <Card title="الحالة التشغيلية" value="جاهز" detail="نظام المؤسسة متصل"/>
          <Card title="الصلاحية الحالية" value={user?.roles?.[0] ?? '—'} detail="RBAC مفعّل"/>
          <Card title="الفروع" value="1" detail="الفرع الرئيسي"/>
        </div>
        <div className="mt-8 flex flex-wrap gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="w-full">
            <h2 className="text-lg font-bold">إدارة المؤسسة</h2>
            <p className="mt-2 text-slate-400">أضف أعضاء الفريق والفروع والعملاء وحدد صلاحياتهم ضمن شركتك فقط.</p>
          </div>
          <Link href="/dashboard/users" className="inline-block rounded-lg bg-cyan-300 px-4 py-2 font-bold text-slate-950">إدارة المستخدمين</Link>
          <Link href="/dashboard/customers" className="inline-block rounded-lg border border-cyan-300 px-4 py-2 font-bold text-cyan-300">إدارة العملاء</Link>
          <Link href="/dashboard/products" className="inline-block rounded-lg border border-cyan-300 px-4 py-2 font-bold text-cyan-300">إدارة المنتجات</Link>
          <Link href="/dashboard/branches" className="inline-block rounded-lg border border-cyan-300 px-4 py-2 font-bold text-cyan-300">إدارة الفروع</Link>
        </div>
      </section>
    </main>
  );
}
function Card({ title, value, detail }: { title: string; value: string; detail: string }) { return <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">{title}</p><strong className="mt-4 block text-2xl text-cyan-300">{value}</strong><p className="mt-2 text-sm text-slate-500">{detail}</p></article>; }

