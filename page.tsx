'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

type OllamaStatus = {
  connected: boolean;
  message: string;
  baseUrl?: string;
  model?: string;
  availableModels?: string[];
  error?: string;
};

export default function OllamaPage() {
  const [status, setStatus] = useState<OllamaStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      setLoadingStatus(true);
      try {
        const res = await fetch(`${api}/ollama/status`, { credentials: 'include' });
        const data = await res.json();
        setStatus(data);
      } catch (error) {
        setStatus({ connected: false, message: 'فشل الاتصال بالواجهة الخلفية' });
      } finally {
        setLoadingStatus(false);
      }
    };

    fetchStatus();
  }, []);

  const handleGenerate = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt || generating) return;

    setGenerating(true);
    setResponse('');
    const eventSource = new EventSource(`${api}/ollama/generate?prompt=${encodeURIComponent(prompt)}`);

    eventSource.onmessage = (event) => {
      // التحقق من إشارة انتهاء البث
      if (event.data === '[DONE]') {
        setGenerating(false); // تم الانتهاء من التوليد
        eventSource.close(); // إغلاق الاتصال بأمان
        return;
      }
      if (event.data) {
        setResponse((prev) => prev + event.data); // إضافة الجزء الجديد من الإجابة
      }
    };

    eventSource.onerror = (err) => {
      console.error('EventSource failed:', err);
      setResponse((prev) => prev + '\n\nحدث خطأ أثناء البث.');
      eventSource.close();
      setGenerating(false);
    };
  };

  const StatusIndicator = () => {
    if (loadingStatus) return <p className="p-5 text-slate-400">جارٍ التحقق من حالة Ollama...</p>;
    if (!status) return null;

    const isConnected = status.connected && status.message === 'Model ready';
    return (
      <div className={`mb-6 rounded-lg p-4 ${isConnected ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
        <p className="font-bold">حالة الاتصال بـ Ollama: {isConnected ? 'متصل وجاهز' : 'غير متصل أو الموديل غير جاهز'}</p>
        <p className="text-sm">الرسالة: {status.message}</p>
        {status.model && <p className="text-sm">الموديل: {status.model}</p>}
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-[#08111f] p-6 text-slate-100">
      <section className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="text-sm text-cyan-300">← العودة إلى لوحة التحكم</Link>
        <h1 className="mt-5 text-3xl font-bold">مساعد الذكاء الاصطناعي (Ollama)</h1>
        <p className="mt-2 text-slate-400">تفاعل مع موديل اللغة المحلي لتوليد النصوص.</p>
        <div className="mt-8">
          <StatusIndicator />
          <form onSubmit={handleGenerate} className="space-y-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="اكتب طلبك هنا..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
              rows={5}
              required
            />
            <button type="submit" disabled={generating || !status?.connected} className="w-full rounded-lg bg-cyan-300 p-2 font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50">
              {generating ? 'جارٍ التوليد...' : 'إرسال'}
            </button>
          </form>
          {response && (
            <div className="mt-6 rounded-lg border border-slate-800 bg-slate-900 p-4">
              <h3 className="font-bold">الإجابة:</h3>
              <p className="mt-2 whitespace-pre-wrap text-slate-300">{response}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}