const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const res = await fetch(url, { ...options, headers });

  if (res.status === 204) {
    return {} as T;
  }

  if (!res.ok) {
    let errMsg = `Server error: ${res.status}`;
    try {
      const data = await res.json();
      errMsg = data.error || errMsg;
    } catch {}
    throw new Error(errMsg);
  }

  return res.json();
}

// ─── Receipts ──────────────────────────────────────────────
export type PaperType = 'office' | 'cardboard' | 'newsprint' | 'kraft' | 'glossy';

export type Receipt = {
  id: string;
  type: PaperType;
  label: string;
  pricePerTon: number;
  kg: number;
  total: number;
  date: string;
  createdAt?: string;
};

export const api = {
  receipts: {
    getAll: (params?: { startDate?: string; endDate?: string; type?: string }) => {
      const qs = new URLSearchParams();
      if (params?.startDate) qs.set('startDate', params.startDate);
      if (params?.endDate) qs.set('endDate', params.endDate);
      if (params?.type) qs.set('type', params.type);
      const q = qs.toString();
      return request<Receipt[]>(`/receipts${q ? `?${q}` : ''}`);
    },
    create: (data: Omit<Receipt, 'id' | 'createdAt'>) =>
      request<Receipt>('/receipts', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<void>(`/receipts/${id}`, { method: 'DELETE' }),
  },

  // ─── Products ──────────────────────────────────────────────
  products: {
    getAll: (params?: { category?: string; q?: string }) => {
      const qs = new URLSearchParams();
      if (params?.category && params.category !== 'all') qs.set('category', params.category);
      if (params?.q) qs.set('q', params.q);
      const q = qs.toString();
      return request<Product[]>(`/products${q ? `?${q}` : ''}`);
    },
    create: (data: { name: string; category: string; price: number }) =>
      request<Product>('/products', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<{ name: string; category: string; price: number }>) =>
      request<Product>(`/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<void>(`/products/${id}`, { method: 'DELETE' }),
  },

  // ─── Sales ─────────────────────────────────────────────────
  sales: {
    getAll: (params?: { kind?: 'sale' | 'debt'; startDate?: string; endDate?: string }) => {
      const qs = new URLSearchParams();
      if (params?.kind) qs.set('kind', params.kind);
      if (params?.startDate) qs.set('startDate', params.startDate);
      if (params?.endDate) qs.set('endDate', params.endDate);
      const q = qs.toString();
      return request<Sale[]>(`/sales${q ? `?${q}` : ''}`);
    },
    create: (data: {
      kind: 'sale' | 'debt';
      clientName: string;
      clientPhone: string;
      productId: string;
      productName: string;
      price: number;
      qty: number;
      total: number;
      paidAmount?: number;
    }) =>
      request<Sale>('/sales', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    markPaid: (id: string, amount?: number) =>
      request<Sale>(`/sales/${id}/pay`, {
        method: 'PATCH',
        body: JSON.stringify(amount !== undefined ? { amount } : {}),
      }),
    delete: (id: string) =>
      request<void>(`/sales/${id}`, { method: 'DELETE' }),
  },

  // ─── Warehouse ─────────────────────────────────────────────
  warehouse: {
    getWorkers: () => request<Worker[]>('/warehouse/workers'),
    createWorker: (data: { name: string; ratePerBlock: number }) =>
      request<Worker>('/warehouse/workers', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateWorker: (id: string, data: Partial<{ name: string; ratePerBlock: number }>) =>
      request<Worker>(`/warehouse/workers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    deleteWorker: (id: string) =>
      request<void>(`/warehouse/workers/${id}`, { method: 'DELETE' }),

    getBatches: (params?: { startDate?: string; endDate?: string }) => {
      const qs = new URLSearchParams();
      if (params?.startDate) qs.set('startDate', params.startDate);
      if (params?.endDate) qs.set('endDate', params.endDate);
      const q = qs.toString();
      return request<Batch[]>(`/warehouse/batches${q ? `?${q}` : ''}`);
    },
    createBatch: (data: {
      date: string;
      productId: string;
      productName: string;
      blocks: number;
      pricePerBlock: number;
      materials: number;
      workers: { workerId: string; name: string; rate: number; blocks: number }[];
    }) =>
      request<Batch>('/warehouse/batches', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    deleteBatch: (id: string) =>
      request<void>(`/warehouse/batches/${id}`, { method: 'DELETE' }),
  },

  // ─── Reports ───────────────────────────────────────────────
  reports: {
    getSummary: (period: '7d' | '30d' | '90d' = '7d') =>
      request<ReportSummary>(`/reports/summary?period=${period}`),
    getRevenueSeries: (period: '7d' | '30d' | '90d' = '7d') =>
      request<{ date: string; revenue: number }[]>(`/reports/revenue-series?period=${period}`),
    getTopProducts: (limit = 5) =>
      request<TopProduct[]>(`/reports/top-products?limit=${limit}`),
    getTopClients: (limit = 5) =>
      request<TopClient[]>(`/reports/top-clients?limit=${limit}`),
    getWorkersStats: () =>
      request<WorkerStat[]>(`/reports/workers-stats`),
  },
};

// ─── Common Types ──────────────────────────────────────────
export type Product = {
  id: string;
  name: string;
  category: 'toilet' | 'napkin' | 'towel' | 'office' | 'other';
  price: number;
  createdAt: string;
};

export type Sale = {
  id: string;
  kind: 'sale' | 'debt';
  clientName: string;
  clientPhone: string;
  productId: string;
  productName: string;
  price: number;
  qty: number;
  total: number;
  paidAmount?: number;
  createdAt: string;
};

export type Worker = {
  id: string;
  name: string;
  ratePerBlock: number;
  createdAt?: string;
};

export type BatchWorker = {
  id?: string;
  workerId: string;
  name: string;
  rate: number;
  blocks: number;
};

export type Batch = {
  id: string;
  date: string;
  productId: string;
  productName: string;
  blocks: number;
  pricePerBlock: number;
  materials: number;
  workers: BatchWorker[];
  createdAt: string;
};

export type ReportSummary = {
  revenue: number;
  salesTotal?: number;
  debtTotal?: number;
  salesCount: number;
  debt: number;
  debtCount: number;
  totalMaterials: number;
  totalWorkerCost: number;
  workerCosts?: number;
  materials?: number;
  receiptsTotal?: number;
  receiptsKg?: number;
  receiptsCount?: number;
  totalExpenses?: number;
  profit: number;
};

export type TopProduct = {
  productId: string;
  productName: string;
  totalRevenue: number;
  totalQty: number;
};

export type TopClient = {
  clientName: string;
  clientPhone: string;
  totalSpent: number;
  ordersCount: number;
};

export type WorkerStat = {
  workerId: string;
  name: string;
  ratePerBlock: number;
  totalBlocks: number;
  totalEarned: number;
  batchCount: number;
};
