'use client';
import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Input } from '@/app/components/ui';

const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  isActive: boolean;
  createdAt: string;
};

type Pagination = { total: number; page: number; limit: number };

function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 10 });
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (page = 1, searchTerm = search) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      const response = await fetch(`${api}/customers?${params}`, { credentials: 'include' });
      if (!response.ok) throw new Error('تعذر تحميل العملاء');
      const data = await response.json();
      setCustomers(data.data);
      setPagination(data.pagination);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر الاتصال بالخدمة');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch(`${api}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(Array.isArray(data.message) ? data.message.join(', ') : data.message);
      return;
    }
    event.currentTarget.reset();
    setMessage('تمت إضافة العميل بنجاح.');
    await load();
  };

  const remove = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا العميل؟')) return;
    setMessage('');
    const response = await fetch(`${api}/customers/${id}`, { method: 'DELETE', credentials: 'include' });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data.message ?? 'تعذر حذف العميل');
      return;
    }
    setMessage('تم حذف العميل بنجاح.');
    await load();
  };

  return { customers, pagination, loading, message, search, setSearch, create, remove, load };
}

export default function CustomersPage() {
  const { customers, pagination, loading, message, search, setSearch, create, remove, load } = useCustomers();

  return (
    <main className="min-h-screen bg-[#08111f] p-6 text-slate-100">
      <section className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-sm text-cyan-300">← العودة إلى لوحة التحكم</Link>
        <h1 className="mt-5 text-3xl font-bold">إدارة العملاء</h1>
        <p className="mt-2 text-slate-400">سجل مركزي لجميع عملاء مؤسستك مع عزل كامل للبيانات.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
          <CustomerForm create={create} message={message} />

          <section className="rounded-2xl border border-slate-800 bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">
              <h2 className="font-bold">العملاء</h2>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load(1, search)}
                placeholder="بحث بالاسم أو البريد…"
                className="w-56 rounded-lg border border-slate-700 bg-slate-950 p-2 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
              />
            </div>

            {loading ? (
              <p className="p-5 text-slate-400">جارٍ التحميل…</p>
            ) : (
              <div className="divide-y divide-slate-800">
                {customers.map((customer) => (
                  <CustomerListItem key={customer.id} customer={customer} onDelete={remove} />
                ))}
                {!customers.length && <p className="p-5 text-slate-400">لا يوجد عملاء بعد.</p>}
              </div>
            )}

            {pagination.total > pagination.limit && (
              <div className="flex items-center justify-between border-t border-slate-800 p-4 text-sm text-slate-400">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => load(pagination.page - 1)}
                  className="rounded-lg border border-slate-700 px-3 py-1 disabled:opacity-40"
                >
                  السابق
                </button>
                <span>صفحة {pagination.page} من {Math.max(1, Math.ceil(pagination.total / pagination.limit))} · {pagination.total} عميل</span>
                <button
                  disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit)}
                  onClick={() => load(pagination.page + 1)}
                  className="rounded-lg border border-slate-700 px-3 py-1 disabled:opacity-40"
                >
                  التالي
                </button>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

function CustomerForm({ create, message }: { create: (event: FormEvent<HTMLFormElement>) => Promise<void>; message: string }) {
  return (
    <form onSubmit={create} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 h-fit">
      <h2 className="font-bold">إضافة عميل</h2>
      <div className="grid grid-cols-2 gap-3">
        <Input name="firstName" label="الاسم الأول" required />
        <Input name="lastName" label="اسم العائلة" required />
      </div>
      <Input name="email" label="البريد الإلكتروني" type="email" required />
      <Input name="phone" label="رقم الهاتف" type="tel" />
      <button className="w-full rounded-lg bg-cyan-300 p-2 font-bold text-slate-950">إضافة العميل</button>
      {message && <p className="text-sm text-amber-300">{message}</p>}
    </form>
  );
}

function CustomerListItem({ customer, onDelete }: { customer: Customer; onDelete: (id: string) => void }) {
  return (
    <article className="flex flex-wrap items-center justify-between gap-2 p-4">
      <div>
        <strong className="text-slate-100">{customer.firstName} {customer.lastName}</strong>
        <p className="mt-1 text-sm text-slate-400">{customer.email}{customer.phone ? ` · ${customer.phone}` : ''}</p>
      </div>
      <button
        onClick={() => onDelete(customer.id)}
        className="rounded-lg border border-red-500/40 px-3 py-1 text-xs font-medium text-red-300 hover:bg-red-500/10"
      >
        حذف
      </button>
    </article>
  );
}

