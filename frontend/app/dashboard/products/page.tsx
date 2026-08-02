'use client';
import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Input } from '@/app/components/ui';

const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

type Product = {
  id: string;
  name: string;
  sku: string;
  description?: string | null;
  price: number;
  cost: number;
  quantity: number;
  unit: string;
  isActive: boolean;
  createdAt: string;
};

type Pagination = { total: number; page: number; limit: number };

type EditingProduct = Product | null;

function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 10 });
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EditingProduct>(null);

  const load = useCallback(async (page = 1, searchTerm = search) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      const response = await fetch(`${api}/products?${params}`, { credentials: 'include' });
      if (!response.ok) throw new Error('تعذر تحميل المنتجات');
      const data = await response.json();
      setProducts(data.data);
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

  const startEdit = (product: Product) => {
    setMessage('');
    setEditing(product);
  };

  const cancelEdit = () => {
    setMessage('');
    setEditing(null);
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch(`${api}/products`, {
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
    setMessage('تمت إضافة المنتج بنجاح.');
    await load();
  };

  const update = async (id: string, event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch(`${api}/products/${id}`, {
      method: 'PATCH',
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
    setEditing(null);
    setMessage('تم تحديث بيانات المنتج بنجاح.');
    await load();
  };

  const remove = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    setMessage('');
    const response = await fetch(`${api}/products/${id}`, { method: 'DELETE', credentials: 'include' });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data.message ?? 'تعذر حذف المنتج');
      return;
    }
    if (editing?.id === id) setEditing(null);
    setMessage('تم حذف المنتج بنجاح.');
    await load();
  };

  return { products, pagination, loading, message, search, setSearch, create, update, remove, load, editing, startEdit, cancelEdit };
}

export default function ProductsPage() {
  const { products, pagination, loading, message, search, setSearch, create, update, remove, load, editing, startEdit, cancelEdit } = useProducts();

  return (
    <main className="min-h-screen bg-[#08111f] p-6 text-slate-100">
      <section className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-sm text-cyan-300">← العودة إلى لوحة التحكم</Link>
        <h1 className="mt-5 text-3xl font-bold">إدارة المنتجات والمخزون</h1>
        <p className="mt-2 text-slate-400">سجل مركزي لمنتجات مؤسستك مع تتبع الأسعار والتكلفة والكمية.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
          <ProductForm
            create={create}
            update={update}
            editing={editing}
            message={message}
            onCancelEdit={cancelEdit}
          />

          <section className="rounded-2xl border border-slate-800 bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">
              <h2 className="font-bold">المنتجات</h2>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load(1, search)}
                placeholder="بحث بالاسم أو SKU…"
                className="w-56 rounded-lg border border-slate-700 bg-slate-950 p-2 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
              />
            </div>

            {loading ? (
              <p className="p-5 text-slate-400">جارٍ التحميل…</p>
            ) : (
              <div className="divide-y divide-slate-800">
                {products.map((product) => (
                  <ProductListItem
                    key={product.id}
                    product={product}
                    onEdit={startEdit}
                    onDelete={remove}
                    editing={editing?.id === product.id}
                  />
                ))}
                {!products.length && <p className="p-5 text-slate-400">لا توجد منتجات بعد.</p>}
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
                <span>صفحة {pagination.page} من {Math.max(1, Math.ceil(pagination.total / pagination.limit))} · {pagination.total} منتج</span>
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

function ProductForm({ create, update, editing, message, onCancelEdit }: {
  create: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  update: (id: string, event: FormEvent<HTMLFormElement>) => Promise<void>;
  editing: EditingProduct;
  message: string;
  onCancelEdit: () => void;
}) {
  const isEditing = editing !== null;
  const [description, setDescription] = useState(editing?.description ?? '');

  useEffect(() => {
    setDescription(editing?.description ?? '');
  }, [editing]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (isEditing && editing) {
      return update(editing.id, event);
    }
    return create(event);
  };

  return (
    <form key={editing?.id ?? 'new'} onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 h-fit">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">{isEditing ? 'تعديل منتج' : 'إضافة منتج'}</h2>
        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-lg border border-slate-600 px-3 py-1 text-xs text-slate-300 hover:bg-slate-800"
          >
            إلغاء
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input name="name" label="اسم المنتج" defaultValue={editing?.name} required />
        <Input name="sku" label="رمز SKU" defaultValue={editing?.sku} required />
      </div>
      <Input name="description" label="الوصف" defaultValue={editing?.description ?? ''} value={description} onChange={(e) => setDescription(e.target.value)} />
      <div className="grid grid-cols-2 gap-3">
        <Input name="price" label="سعر البيع" type="number" step="0.01" min="0" defaultValue={editing?.price ?? ''} required />
        <Input name="cost" label="التكلفة" type="number" step="0.01" min="0" defaultValue={editing?.cost ?? ''} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input name="quantity" label="الكمية" type="number" step="1" min="0" defaultValue={editing?.quantity ?? ''} />
        <Input name="unit" label="الوحدة" defaultValue={editing?.unit ?? 'piece'} />
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-300">
        <input type="checkbox" name="isActive" defaultChecked={editing?.isActive ?? true} className="h-4 w-4 rounded border-slate-700 bg-slate-950" />
        المنتج نشط
      </label>
      <button className="w-full rounded-lg bg-cyan-300 p-2 font-bold text-slate-950">
        {isEditing ? 'حفظ التعديلات' : 'إضافة المنتج'}
      </button>
      {message && <p className="text-sm text-amber-300">{message}</p>}
    </form>
  );
}

function ProductListItem({ product, onEdit, onDelete, editing }: { product: Product; onEdit: (product: Product) => void; onDelete: (id: string) => void; editing: boolean }) {
  return (
    <article className={`flex flex-wrap items-center justify-between gap-2 p-4 ${editing ? 'bg-slate-800/60' : ''}`}>
      <div>
        <strong className="text-slate-100">{product.name}</strong>
        <p className="mt-1 text-sm text-slate-400">SKU: {product.sku}{product.unit ? ` · ${product.unit}` : ''}</p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <span className="rounded bg-slate-800 px-2 py-1 text-cyan-300">السعر: {product.price}</span>
          <span className="rounded bg-slate-800 px-2 py-1 text-slate-300">التكلفة: {product.cost}</span>
          <span className={`rounded px-2 py-1 ${product.quantity > 0 ? 'bg-emerald-900/40 text-emerald-300' : 'bg-red-900/40 text-red-300'}`}>
            المخزون: {product.quantity}
          </span>
          {!product.isActive && <span className="rounded bg-slate-800 px-2 py-1 text-slate-400">غير نشط</span>}
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onEdit(product)}
          className="rounded-lg border border-cyan-300/40 px-3 py-1 text-xs font-medium text-cyan-300 hover:bg-cyan-300/10"
        >
          تعديل
        </button>
        <button
          onClick={() => onDelete(product.id)}
          className="rounded-lg border border-red-500/40 px-3 py-1 text-xs font-medium text-red-300 hover:bg-red-500/10"
        >
          حذف
        </button>
      </div>
    </article>
  );
}

