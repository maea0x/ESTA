'use client';
import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

import { Input } from '@/app/components/ui';
const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
type User = { id: string; firstName: string; lastName: string; email: string; status: string; roles: string[] };

// Custom Hook for managing users data
function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${api}/users`, { credentials: 'include' });
      if (!response.ok) throw new Error('تعذر تحميل المستخدمين');
      setUsers(await response.json());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر الاتصال بالخدمة');
    } finally {
      setLoading(false);
    }
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch(`${api}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) {
      setMessage(Array.isArray(data.message) ? data.message.join(', ') : data.message);
      return;
    }
    event.currentTarget.reset();
    setMessage('تمت إضافة المستخدم بنجاح.');
    await load(); // Reload users after creation
  };

  useEffect(() => { load(); }, []);

  return { users, message, loading, create, load };
}

// Component for the user creation form
function UserForm({ create, message }: { create: (event: FormEvent<HTMLFormElement>) => Promise<void>; message: string }) {
  return (
    <form onSubmit={create} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <h2 className="font-bold">إضافة مستخدم</h2>
      <Input name="firstName" label="الاسم الأول" required />
      <Input name="lastName" label="اسم العائلة" required />
      <Input name="email" label="البريد الإلكتروني" type="email" required />
      <label className="block text-sm text-slate-300">
        الدور
        <select name="role" className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2">
          <option value="MANAGER">مدير</option>
          <option value="ACCOUNTANT">محاسب</option>
          <option value="SALES">مبيعات</option>
          <option value="INVENTORY_VIEWER">عرض المخزون</option>
          <option value="ADMIN">مسؤول</option>
        </select>
      </label>
      <Input name="temporaryPassword" label="كلمة مرور مؤقتة (12 حرفًا على الأقل)" type="password" minLength={12} required />
      <button className="w-full rounded-lg bg-cyan-300 p-2 font-bold text-slate-950">إضافة</button>
      {message && <p className="text-sm text-amber-300">{message}</p>}
    </form>
  );
}

// Component for the list of users
function UserList({ users, loading }: { users: User[]; loading: boolean }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div className="border-b border-slate-800 p-5 font-bold">أعضاء الفريق</div>
      {loading ? <p className="p-5 text-slate-400">جارٍ التحميل…</p> : (
        <div className="divide-y divide-slate-800">
          {users.map(user => <UserListItem key={user.id} user={user} />)}
          {!users.length && <p className="p-5 text-slate-400">لا يوجد مستخدمون بعد.</p>}
        </div>
      )}
    </section>
  );
}

// Component for a single user item
function UserListItem({ user }: { user: User }) {
  return (
    <article className="flex flex-wrap items-center justify-between gap-2 p-4">
      <div>
        <strong className="text-slate-100">{user.firstName} {user.lastName}</strong>
        <p className="mt-1 text-sm text-slate-400">{user.email} · {user.status}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {user.roles.map(role => (
          <span key={role} className="rounded bg-slate-800 px-2 py-1 text-xs font-medium text-cyan-300">{role}</span>
        ))}
      </div>
    </article>
  );
}

export default function UsersPage() {
  const { users, message, loading, create } = useUsers();
  return (
    <main className="min-h-screen bg-[#08111f] p-6 text-slate-100">
      <section className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-sm text-cyan-300">← العودة إلى لوحة التحكم</Link>
        <h1 className="mt-5 text-3xl font-bold">المستخدمون والصلاحيات</h1>
        <p className="mt-2 text-slate-400">جميع الحسابات المعروضة معزولة داخل مؤسستك.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <UserForm create={create} message={message} />
          <UserList users={users} loading={loading} />
        </div>
      </section>
    </main>
  );
}
