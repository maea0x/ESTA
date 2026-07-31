'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from './user-provider';
import { Input } from './components/ui';

const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

type Mode = 'login' | 'register';

export default function Home() {
  const { setUser } = useUser();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('login');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());

    try {
      const response = await fetch(`${api}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Send cookies with the request
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle NestJS validation pipe errors which come as an array
        const errorMessage = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        throw new Error(errorMessage);
      }

      // The user object is returned upon successful login/registration
      localStorage.setItem('esta_user', JSON.stringify(data.user)); // Keep for persistence
      setUser(data.user); // Update context

      router.push('/dashboard');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تعذر الاتصال بالخدمة');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_80%_15%,#173665,transparent_30%),#08111f] px-6 py-10">
      <section className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.3fr_.7fr]">
        <div className="pt-12">
          <p className="text-sm text-cyan-300">ESTA ENTERPRISE · v1.0</p>
          <h1 className="mt-5 text-5xl font-bold leading-tight">
            نظام تشغيل الأعمال<br/><span className="text-cyan-300">بذكاء أوضح.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
            منصة موحّدة لإدارة الشركة، فروعها، عملياتها، وقراراتها. هذه هي نواة ESTA الآمنة ومتعددة المستأجرين.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-3 text-center text-sm">
            <Metric value="Multi-tenant" label="عزل الشركات" />
            <Metric value="RBAC" label="صلاحيات دقيقة" />
            <Metric value="API Ready" label="تكاملات" />
          </div>
        </div>
        <div className="rounded-3xl border border-slate-700 bg-slate-950/70 p-7 shadow-2xl backdrop-blur">
          <AuthTabs mode={mode} setMode={setMode} />
          <AuthForm mode={mode} loading={loading} message={message} onSubmit={submit} />
        </div>
      </section>
    </main>
  );
}

function AuthTabs({ mode, setMode }: { mode: Mode; setMode: (mode: Mode) => void }) {
  const baseClasses = 'pb-3';
  const activeClasses = 'border-b-2 border-cyan-300 text-cyan-300';
  const inactiveClasses = 'text-slate-400';

  return (
    <div className="mb-7 flex gap-4 border-b border-slate-800">
      <button onClick={() => setMode('login')} className={`${baseClasses} ${mode === 'login' ? activeClasses : inactiveClasses}`}>
        دخول
      </button>
      <button onClick={() => setMode('register')} className={`${baseClasses} ${mode === 'register' ? activeClasses : inactiveClasses}`}>
        إنشاء شركة
      </button>
    </div>
  );
}

function AuthForm({ mode, loading, message, onSubmit }: { mode: Mode; loading: boolean; message: string; onSubmit: (e: FormEvent<HTMLFormElement>) => void }) {
  const isRegister = mode === 'register';
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {isRegister && (
        <>
          <Input name="organizationName" label="اسم الشركة" required />
          <Input name="organizationSlug" label="معرّف الشركة (بالإنجليزية)" pattern="[a-z0-9-]{3,48}" required />
          <div className="grid grid-cols-2 gap-3">
            <Input name="firstName" label="الاسم الأول" required />
            <Input name="lastName" label="اسم العائلة" required />
          </div>
        </>
      )}
      <Input name="email" label="البريد الإلكتروني" type="email" required />
      <Input name="password" label="كلمة المرور" type="password" minLength={12} required />
      <button disabled={loading} className="w-full rounded-xl bg-cyan-300 px-4 py-3 font-bold text-slate-950 disabled:opacity-60">
        {loading ? 'جارٍ المعالجة…' : isRegister ? 'إنشاء مساحة العمل' : 'تسجيل الدخول'}
      </button>
      {message && <p className="rounded-lg bg-slate-800 p-3 text-sm text-slate-200">{message}</p>}
    </form>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-3">
      <strong className="block text-cyan-300">{value}</strong>
      <span className="mt-1 block text-slate-400">{label}</span>
    </div>
  );
}
