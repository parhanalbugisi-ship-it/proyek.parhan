import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingCart,
  Receipt,
  Package,
  ClipboardList,
  BarChart3,
  ShieldCheck,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  Menu as MenuIcon,
  Coffee,
  TrendingUp,
  Printer,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  UserCheck,
  Layers,
  Calculator,
  Wallet,
  CreditCard,
  QrCode,
  Info,
  Droplets,
  PackagePlus,
  Eye,
  Minus,
  Check,
  type LucideIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

// ==========================================
// TIPE DATA (TYPESCRIPT)
// ==========================================

type ModuleId =
  | 'dashboard'
  | 'menu'
  | 'pos'
  | 'transactions'
  | 'stock'
  | 'recipes'
  | 'reports'
  | 'users';

type Role = 'Admin/Owner' | 'Kasir' | 'Staff Gudang/Dapur';
type MenuCategory = 'Kopi' | 'Non-Kopi' | 'Makanan Berat' | 'Camilan';
type CategoryFilter = 'Semua' | MenuCategory;
type MenuStatus = 'Tersedia' | 'Habis';
type PaymentMethod = 'QRIS' | 'Tunai' | 'Transfer';
type TransactionStatus = 'Diproses' | 'Selesai' | 'Dibatalkan';
type TransactionStatusFilter = 'Semua' | TransactionStatus;
type MutationType = 'Masuk' | 'Keluar';
type UserStatus = 'Aktif' | 'Nonaktif';
type ToastType = 'success' | 'error' | 'info';
type StockStatus = 'Habis' | 'Menipis' | 'Aman';
type ReportPeriod = 'today' | '7d' | '30d' | 'all';
type ReportTab = 'sales' | 'stock' | 'top';

interface Ingredient {
  id: string;
  name: string;
  stock: number;
  unit: string;
  minStock: number;
  costPerUnit: number;
}

interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  status: MenuStatus;
  desc: string;
}

interface RecipeItem {
  ingredientId: string;
  qty: number;
}

type RecipeMap = Record<string, RecipeItem[]>;

interface TransactionItem {
  menuId: string;
  name: string;
  price: number;
  qty: number;
}

interface Transaction {
  id: string;
  date: string;
  customer: string;
  table: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  items: TransactionItem[];
  total: number;
  paid: number;
  change: number;
  cashier: string;
}

interface StockMutation {
  id: string;
  date: string;
  ingredientId: string;
  type: MutationType;
  qty: number;
  note: string;
}

interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
}

type PermissionsMap = Record<Role, ModuleId[]>;

interface ModuleDef {
  id: ModuleId;
  label: string;
  icon: LucideIcon;
}

interface ToastState {
  message: string;
  type: ToastType;
  id: number;
}

interface MenuMetrics {
  hpp: number;
  maxPortions: number | null;
}

interface CartItem extends MenuItem {
  qty: number;
}

interface CheckoutPayload {
  customer: string;
  table: string;
  paymentMethod: PaymentMethod;
  paid: number;
  cartItems: CartItem[];
}

// ==========================================
// DATA AWAL (DUMMY REALISTIS WARKOP INDONESIA)
// ==========================================

const INITIAL_INGREDIENTS: Ingredient[] = [
  { id: 'BB-01', name: 'Biji Kopi Robusta', stock: 1200, unit: 'gram', minStock: 300, costPerUnit: 160 },
  { id: 'BB-02', name: 'Susu UHT Full Cream', stock: 3500, unit: 'ml', minStock: 1000, costPerUnit: 20 },
  { id: 'BB-03', name: 'Gula Aren Cair', stock: 450, unit: 'ml', minStock: 300, costPerUnit: 55 },
  { id: 'BB-04', name: 'Kental Manis Putih', stock: 900, unit: 'gram', minStock: 250, costPerUnit: 35 },
  { id: 'BB-05', name: 'Mie Instan Goreng', stock: 28, unit: 'bungkus', minStock: 15, costPerUnit: 3200 },
  { id: 'BB-06', name: 'Telur Ayam', stock: 18, unit: 'butir', minStock: 12, costPerUnit: 2000 },
  { id: 'BB-07', name: 'Roti Tawar Tebal', stock: 24, unit: 'lembar', minStock: 10, costPerUnit: 1500 },
  { id: 'BB-08', name: 'Selai Coklat', stock: 400, unit: 'gram', minStock: 150, costPerUnit: 60 },
  { id: 'BB-09', name: 'Keju Cheddar', stock: 500, unit: 'gram', minStock: 200, costPerUnit: 120 },
  { id: 'BB-10', name: 'Teh Celup Melati', stock: 45, unit: 'kantong', minStock: 15, costPerUnit: 500 },
  { id: 'BB-11', name: 'Gula Pasir', stock: 2000, unit: 'gram', minStock: 500, costPerUnit: 18 },
  { id: 'BB-12', name: 'Pisang Kepok', stock: 30, unit: 'buah', minStock: 10, costPerUnit: 1800 },
  { id: 'BB-13', name: 'Tepung Terigu', stock: 1500, unit: 'gram', minStock: 400, costPerUnit: 14 },
  { id: 'BB-14', name: 'Bubuk Matcha', stock: 350, unit: 'gram', minStock: 100, costPerUnit: 220 },
];

const INITIAL_MENUS: MenuItem[] = [
  { id: 'MN-01', name: 'Kopi Susu Gula Aren', category: 'Kopi', price: 14000, status: 'Tersedia', desc: 'Espresso robusta, susu UHT segar, dan gula aren murni.' },
  { id: 'MN-02', name: 'Kopi Hitam Tubruk', category: 'Kopi', price: 10000, status: 'Tersedia', desc: 'Seduhan kopi robusta klasik warkop dengan aroma kuat.' },
  { id: 'MN-03', name: 'Es Teh Manis', category: 'Non-Kopi', price: 6000, status: 'Tersedia', desc: 'Teh melati seduh segar dengan gula pasir dan es batu.' },
  { id: 'MN-04', name: 'Es Matcha Latte', category: 'Non-Kopi', price: 14000, status: 'Tersedia', desc: 'Paduan teh hijau matcha dan susu UHT creamy.' },
  { id: 'MN-05', name: 'Indomie Goreng Telur', category: 'Makanan Berat', price: 13000, status: 'Tersedia', desc: 'Indomie goreng spesial ditambah telur ceplok atau orak-arik.' },
  { id: 'MN-06', name: 'Roti Bakar Coklat Keju', category: 'Camilan', price: 14000, status: 'Tersedia', desc: 'Roti tawar bakar renyah dengan olesan coklat dan parutan keju.' },
  { id: 'MN-07', name: 'Pisang Goreng Krispi', category: 'Camilan', price: 12000, status: 'Tersedia', desc: 'Pisang kepok goreng balut tepung dengan topping susu & keju.' },
];

const INITIAL_RECIPES: RecipeMap = {
  'MN-01': [
    { ingredientId: 'BB-01', qty: 15 },
    { ingredientId: 'BB-02', qty: 120 },
    { ingredientId: 'BB-03', qty: 20 },
  ],
  'MN-02': [
    { ingredientId: 'BB-01', qty: 12 },
    { ingredientId: 'BB-11', qty: 15 },
  ],
  'MN-03': [
    { ingredientId: 'BB-10', qty: 1 },
    { ingredientId: 'BB-11', qty: 25 },
  ],
  'MN-04': [
    { ingredientId: 'BB-14', qty: 15 },
    { ingredientId: 'BB-02', qty: 150 },
    { ingredientId: 'BB-11', qty: 15 },
  ],
  'MN-05': [
    { ingredientId: 'BB-05', qty: 1 },
    { ingredientId: 'BB-06', qty: 1 },
  ],
  'MN-06': [
    { ingredientId: 'BB-07', qty: 2 },
    { ingredientId: 'BB-08', qty: 20 },
    { ingredientId: 'BB-09', qty: 25 },
    { ingredientId: 'BB-04', qty: 15 },
  ],
  'MN-07': [
    { ingredientId: 'BB-12', qty: 2 },
    { ingredientId: 'BB-13', qty: 40 },
    { ingredientId: 'BB-04', qty: 15 },
    { ingredientId: 'BB-09', qty: 15 },
  ],
};

const getPastDateISO = (daysAgo: number, hours = 10, minutes = 0): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
};

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'TRX-20261218-001',
    date: getPastDateISO(0, 9, 15),
    customer: 'Budi Santoso',
    table: 'Meja 02',
    paymentMethod: 'QRIS',
    status: 'Selesai',
    items: [
      { menuId: 'MN-01', name: 'Kopi Susu Gula Aren', price: 14000, qty: 2 },
      { menuId: 'MN-06', name: 'Roti Bakar Coklat Keju', price: 14000, qty: 1 },
    ],
    total: 42000,
    paid: 42000,
    change: 0,
    cashier: 'Rizky Pratama',
  },
  {
    id: 'TRX-20261218-002',
    date: getPastDateISO(0, 11, 30),
    customer: 'Siti Aisyah',
    table: 'Meja 05',
    paymentMethod: 'Tunai',
    status: 'Selesai',
    items: [
      { menuId: 'MN-05', name: 'Indomie Goreng Telur', price: 13000, qty: 2 },
      { menuId: 'MN-03', name: 'Es Teh Manis', price: 6000, qty: 2 },
    ],
    total: 38000,
    paid: 50000,
    change: 12000,
    cashier: 'Rizky Pratama',
  },
  {
    id: 'TRX-20261218-003',
    date: getPastDateISO(0, 14, 10),
    customer: 'Andi Wijaya',
    table: 'Takeaway',
    paymentMethod: 'Transfer',
    status: 'Diproses',
    items: [
      { menuId: 'MN-01', name: 'Kopi Susu Gula Aren', price: 14000, qty: 3 },
      { menuId: 'MN-07', name: 'Pisang Goreng Krispi', price: 12000, qty: 2 },
    ],
    total: 66000,
    paid: 66000,
    change: 0,
    cashier: 'Rizky Pratama',
  },
  {
    id: 'TRX-20261217-014',
    date: getPastDateISO(1, 16, 45),
    customer: 'Dewi Lestari',
    table: 'Meja 01',
    paymentMethod: 'QRIS',
    status: 'Selesai',
    items: [
      { menuId: 'MN-02', name: 'Kopi Hitam Tubruk', price: 10000, qty: 2 },
      { menuId: 'MN-06', name: 'Roti Bakar Coklat Keju', price: 14000, qty: 2 },
    ],
    total: 48000,
    paid: 48000,
    change: 0,
    cashier: 'Rizky Pratama',
  },
  {
    id: 'TRX-20261216-009',
    date: getPastDateISO(2, 19, 20),
    customer: 'Fajar Nugroho',
    table: 'Meja 04',
    paymentMethod: 'Tunai',
    status: 'Selesai',
    items: [
      { menuId: 'MN-05', name: 'Indomie Goreng Telur', price: 13000, qty: 3 },
      { menuId: 'MN-01', name: 'Kopi Susu Gula Aren', price: 14000, qty: 1 },
      { menuId: 'MN-03', name: 'Es Teh Manis', price: 6000, qty: 2 },
    ],
    total: 65000,
    paid: 100000,
    change: 35000,
    cashier: 'Rizky Pratama',
  },
  {
    id: 'TRX-20261215-005',
    date: getPastDateISO(3, 20, 10),
    customer: 'Hendra Gunawan',
    table: 'Meja 03',
    paymentMethod: 'QRIS',
    status: 'Selesai',
    items: [
      { menuId: 'MN-07', name: 'Pisang Goreng Krispi', price: 12000, qty: 3 },
      { menuId: 'MN-01', name: 'Kopi Susu Gula Aren', price: 14000, qty: 2 },
    ],
    total: 64000,
    paid: 64000,
    change: 0,
    cashier: 'Rizky Pratama',
  },
  {
    id: 'TRX-20261214-011',
    date: getPastDateISO(4, 15, 0),
    customer: 'Rina Marlina',
    table: 'Takeaway',
    paymentMethod: 'Tunai',
    status: 'Selesai',
    items: [
      { menuId: 'MN-02', name: 'Kopi Hitam Tubruk', price: 10000, qty: 4 },
    ],
    total: 40000,
    paid: 50000,
    change: 10000,
    cashier: 'Rizky Pratama',
  },
];

const INITIAL_MUTATIONS: StockMutation[] = [
  { id: 'MT-001', date: getPastDateISO(0, 8, 0), ingredientId: 'BB-01', type: 'Masuk', qty: 1000, note: 'Restock pagi dari supplier kopi • Biji Kopi Robusta +1.000 gram • Oleh: Siti Rahma' },
  { id: 'MT-002', date: getPastDateISO(0, 9, 15), ingredientId: 'BB-01', type: 'Keluar', qty: 30, note: 'Penjualan TRX-20261218-001 • Kopi Susu Gula Aren (2x) • Budi Santoso (Meja 02) • QRIS • Total Rp 42.000 • Kasir: Rizky Pratama' },
  { id: 'MT-003', date: getPastDateISO(0, 9, 15), ingredientId: 'BB-02', type: 'Keluar', qty: 240, note: 'Penjualan TRX-20261218-001 • Kopi Susu Gula Aren (2x) • Budi Santoso (Meja 02) • QRIS • Total Rp 42.000 • Kasir: Rizky Pratama' },
  { id: 'MT-004', date: getPastDateISO(0, 11, 30), ingredientId: 'BB-05', type: 'Keluar', qty: 2, note: 'Penjualan TRX-20261218-002 • Indomie Goreng Telur (2x) • Siti Aisyah (Meja 05) • Tunai • Total Rp 38.000 • Kasir: Rizky Pratama' },
  { id: 'MT-005', date: getPastDateISO(0, 14, 10), ingredientId: 'BB-01', type: 'Keluar', qty: 45, note: 'Penjualan TRX-20261218-003 • Kopi Susu Gula Aren (3x) • Andi Wijaya (Takeaway) • Transfer • Total Rp 66.000 • Kasir: Rizky Pratama' },
  { id: 'MT-006', date: getPastDateISO(1, 7, 30), ingredientId: 'BB-02', type: 'Masuk', qty: 2000, note: 'Pembelian mingguan supplier susu • Susu UHT Full Cream +2.000 ml • Oleh: Siti Rahma' },
];

const INITIAL_USERS: UserAccount[] = [
  { id: 'USR-01', name: 'BANG AMAD', email: 'bangamad@warkopmataair.id', role: 'Admin/Owner', status: 'Aktif' },
  { id: 'USR-02', name: 'Rizky Pratama', email: 'rizky@warkopmataair.id', role: 'Kasir', status: 'Aktif' },
  { id: 'USR-03', name: 'Siti Rahma', email: 'siti@warkopmataair.id', role: 'Staff Gudang/Dapur', status: 'Aktif' },
  { id: 'USR-04', name: 'Deni Kurniawan', email: 'deni@warkopmataair.id', role: 'Kasir', status: 'Nonaktif' },
];

const MODULES: ModuleDef[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'menu', label: 'Manajemen Menu', icon: UtensilsCrossed },
  { id: 'pos', label: 'Pemesanan Menu', icon: ShoppingCart },
  { id: 'transactions', label: 'Manajemen Transaksi', icon: Receipt },
  { id: 'stock', label: 'Stok Bahan Baku', icon: Package },
  { id: 'recipes', label: 'Resep & Pemakaian', icon: ClipboardList },
  { id: 'reports', label: 'Laporan', icon: BarChart3 },
  { id: 'users', label: 'Pengguna & Akses', icon: ShieldCheck },
];

const INITIAL_PERMISSIONS: PermissionsMap = {
  'Admin/Owner': ['dashboard', 'menu', 'pos', 'transactions', 'stock', 'recipes', 'reports', 'users'],
  Kasir: ['dashboard', 'pos', 'transactions', 'menu'],
  'Staff Gudang/Dapur': ['dashboard', 'stock', 'recipes', 'transactions'],
};

const CATEGORIES: CategoryFilter[] = ['Semua', 'Kopi', 'Non-Kopi', 'Makanan Berat', 'Camilan'];
const MENU_CATEGORIES: MenuCategory[] = ['Kopi', 'Non-Kopi', 'Makanan Berat', 'Camilan'];
const ROLES: Role[] = ['Admin/Owner', 'Kasir', 'Staff Gudang/Dapur'];
const CHART_COLORS = ['#0ea5e9', '#38bdf8', '#0284c7', '#7dd3fc', '#0369a1'];

// ==========================================
// FUNGSI HELPER
// ==========================================

const formatRupiah = (num: number | string | null | undefined): string => {
  const numeric = typeof num === 'string' ? Number(num) : num;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(numeric) ? (numeric as number) : 0);
};

const formatDateTime = (isoString: string): string => {
  const d = new Date(isoString);
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getLocalDateKey = (dateInput: Date | string): string => {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getNextSequentialId = (prefix: string, existingIds: string[], padLength = 2): string => {
  const maxNum = existingIds.reduce((max, id) => {
    const match = id.match(new RegExp(`^${prefix}-(\\d+)$`));
    if (!match) return max;
    const parsed = Number(match[1]);
    return parsed > max ? parsed : max;
  }, 0);
  return `${prefix}-${String(maxNum + 1).padStart(padLength, '0')}`;
};

const getStockStatus = (stock: number, minStock: number): StockStatus => {
  if (stock <= 0) return 'Habis';
  if (stock <= minStock) return 'Menipis';
  return 'Aman';
};

// ==========================================
// KOMPONEN UTAMA APP
// ==========================================

export default function App() {
  // State Navigasi & UI
  const [activeTab, setActiveTab] = useState<ModuleId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // State Data Utama (Terhubung Antar Modul)
  const [ingredients, setIngredients] = useState<Ingredient[]>(INITIAL_INGREDIENTS);
  const [menus, setMenus] = useState<MenuItem[]>(INITIAL_MENUS);
  const [recipes, setRecipes] = useState<RecipeMap>(INITIAL_RECIPES);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [mutations, setMutations] = useState<StockMutation[]>(INITIAL_MUTATIONS);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [permissions, setPermissions] = useState<PermissionsMap>(INITIAL_PERMISSIONS);
  const [currentUserId, setCurrentUserId] = useState<string>('USR-01');

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];
  const allowedModules = useMemo<ModuleId[]>(
    () => (currentUser ? permissions[currentUser.role] : undefined) || ['dashboard'],
    [currentUser, permissions]
  );

  // Toast Notification Helper (anti race-condition)
  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ message, type, id });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Pastikan user yang berganti role tetap berada di tab yang diizinkan
  useEffect(() => {
    if (!allowedModules.includes(activeTab)) {
      setActiveTab(allowedModules[0] || 'dashboard');
    }
  }, [allowedModules, activeTab]);

  // Fungsi Hitung Maksimal Porsi & HPP berdasarkan Resep & Stok saat ini
  const getMenuMetrics = useCallback(
    (menuId: string): MenuMetrics => {
      const recipeItems = recipes[menuId] || [];
      if (recipeItems.length === 0) return { hpp: 0, maxPortions: null };

      let hpp = 0;
      let maxPortions = Infinity;

      recipeItems.forEach((item) => {
        const ing = ingredients.find((i) => i.id === item.ingredientId);
        if (ing && item.qty > 0) {
          hpp += ing.costPerUnit * item.qty;
          const possible = Math.floor(ing.stock / item.qty);
          if (possible < maxPortions) maxPortions = possible;
        }
      });

      return { hpp, maxPortions: maxPortions === Infinity ? 0 : maxPortions };
    },
    [ingredients, recipes]
  );

  // Fungsi Checkout dari POS -> Buat Transaksi + Kurangi Stok Otomatis + Catat Mutasi
  const handleCheckout = ({ customer, table, paymentMethod, paid, cartItems }: CheckoutPayload): Transaction => {
    const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const change = paymentMethod === 'Tunai' ? paid - total : 0;

    const now = new Date();
    const todayCompact = getLocalDateKey(now).replace(/-/g, '');
    const trxId = getNextSequentialId(
      `TRX-${todayCompact}`,
      transactions.map((t) => t.id),
      3
    );
    const nowIso = now.toISOString();

    const newTransaction: Transaction = {
      id: trxId,
      date: nowIso,
      customer: customer.trim() || 'Pelanggan Umum',
      table: table || 'Takeaway',
      paymentMethod,
      status: 'Diproses',
      items: cartItems.map((i) => ({ menuId: i.id, name: i.name, price: i.price, qty: i.qty })),
      total,
      paid: paymentMethod === 'Tunai' ? paid : total,
      change,
      cashier: currentUser?.name || 'Admin',
    };

    // Hitung total pemakaian bahan baku berdasarkan resep
    const usageMap: Record<string, number> = {};
    const usageMenusMap: Record<string, string[]> = {};
    cartItems.forEach((item) => {
      const recipe = recipes[item.id] || [];
      recipe.forEach((r) => {
        usageMap[r.ingredientId] = (usageMap[r.ingredientId] || 0) + r.qty * item.qty;
        if (!usageMenusMap[r.ingredientId]) {
          usageMenusMap[r.ingredientId] = [];
        }
        usageMenusMap[r.ingredientId].push(`${item.name} (${item.qty}x)`);
      });
    });

    // Update stok bahan baku
    setIngredients((prev) =>
      prev.map((ing) => {
        const used = usageMap[ing.id] || 0;
        if (used > 0) {
          return { ...ing, stock: Math.max(0, ing.stock - used) };
        }
        return ing;
      })
    );

    // Tambah riwayat mutasi keluar otomatis dengan keterangan detail
    const newMutations: StockMutation[] = Object.entries(usageMap).map(([ingredientId, qty], idx) => {
      const menuDetail = usageMenusMap[ingredientId]?.join(', ') || '-';
      return {
        id: `MT-${Date.now()}-${idx}`,
        date: nowIso,
        ingredientId,
        type: 'Keluar',
        qty,
        note: `Penjualan ${trxId} • ${menuDetail} • ${newTransaction.customer} (${newTransaction.table}) • ${paymentMethod} • Total ${formatRupiah(total)} • Kasir: ${newTransaction.cashier}`,
      };
    });

    if (newMutations.length > 0) {
      setMutations((prev) => [...newMutations, ...prev]);
    }
    setTransactions((prev) => [newTransaction, ...prev]);
    showToast(`Pesanan ${trxId} berhasil dibayar! Stok bahan baku otomatis diperbarui.`, 'success');
    return newTransaction;
  };

  // Fungsi Update Status Transaksi (kembalikan stok otomatis jika pesanan dibatalkan)
  const handleUpdateTransactionStatus = (trxId: string, newStatus: TransactionStatus) => {
    const targetTrx = transactions.find((t) => t.id === trxId);
    if (!targetTrx || targetTrx.status === newStatus) return;

    if (targetTrx.status === 'Diproses' && newStatus === 'Dibatalkan') {
      const restoreMap: Record<string, number> = {};
      const restoreMenusMap: Record<string, string[]> = {};
      targetTrx.items.forEach((item) => {
        const recipe = recipes[item.menuId] || [];
        recipe.forEach((r) => {
          restoreMap[r.ingredientId] = (restoreMap[r.ingredientId] || 0) + r.qty * item.qty;
          if (!restoreMenusMap[r.ingredientId]) {
            restoreMenusMap[r.ingredientId] = [];
          }
          restoreMenusMap[r.ingredientId].push(`${item.name} (${item.qty}x)`);
        });
      });

      if (Object.keys(restoreMap).length > 0) {
        const nowIso = new Date().toISOString();
        const actorName = currentUser?.name || 'Admin';
        setIngredients((prev) =>
          prev.map((ing) => {
            const restored = restoreMap[ing.id] || 0;
            return restored > 0 ? { ...ing, stock: ing.stock + restored } : ing;
          })
        );
        const restoreMutations: StockMutation[] = Object.entries(restoreMap).map(([ingredientId, qty], idx) => {
          const menuDetail = restoreMenusMap[ingredientId]?.join(', ') || '-';
          return {
            id: `MT-${Date.now()}-R${idx}`,
            date: nowIso,
            ingredientId,
            type: 'Masuk',
            qty,
            note: `Pembatalan ${trxId} • Pengembalian stok dari ${menuDetail} • ${targetTrx.customer} (${targetTrx.table}) • Metode ${targetTrx.paymentMethod} • Oleh: ${actorName}`,
          };
        });
        setMutations((prev) => [...restoreMutations, ...prev]);
      }
    }

    setTransactions((prev) => prev.map((t) => (t.id === trxId ? { ...t, status: newStatus } : t)));
    showToast(
      newStatus === 'Dibatalkan'
        ? `Transaksi ${trxId} dibatalkan dan stok bahan baku dikembalikan.`
        : `Status transaksi ${trxId} diubah menjadi "${newStatus}".`,
      'success'
    );
  };

  // Export CSV helper (menggunakan Blob + UTF-8 BOM agar aman untuk Excel & karakter khusus)
  const exportToCSV = (filename: string, headers: string[], rows: Array<Array<string | number>>) => {
    const csvBody = [
      headers.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(','),
      ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Berhasil mengekspor ${filename}`, 'success');
  };

  const activeModuleObj = MODULES.find((m) => m.id === activeTab);
  const lowStockCount = ingredients.filter((i) => i.stock <= i.minStock).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col lg:flex-row font-sans">
      {/* Styles khusus cetak struk, laporan & animasi toast */}
      <style>{`
        @keyframes bounce-short {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-bounce-short {
          animation: bounce-short 0.35s ease-in-out 1;
        }
        @media print {
          body * { visibility: hidden; }
          #printable-area, #printable-area * { visibility: visible; }
          #printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            box-shadow: none !important;
            padding: 20px !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* OVERLAY MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-white border-r border-sky-100 shadow-sm flex flex-col transition-transform duration-200 ease-in-out no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-sky-100 bg-gradient-to-r from-sky-600 to-sky-500 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center shadow-inner">
              <Droplets className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight tracking-tight">Warkop Mata Air</h1>
              <p className="text-[11px] text-sky-100 font-medium">Sistem Menu & Stok</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/20 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Modul Utama ({allowedModules.length}/8)
          </p>
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const isAllowed = allowedModules.includes(mod.id);
            const isActive = activeTab === mod.id;

            if (!isAllowed) return null;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setActiveTab(mod.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-white' : 'text-sky-500'}`} />
                <span className="truncate">{mod.label}</span>
                {mod.id === 'stock' && lowStockCount > 0 && (
                  <span
                    className={`ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-white text-sky-600' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {lowStockCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Simulasi Switch User Demo */}
        <div className="p-4 border-t border-sky-100 bg-sky-50/50 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
            <UserCheck className="w-4 h-4 text-sky-600" />
            <span>Simulasi Akun (RBAC)</span>
          </div>
          <select
            value={currentUserId}
            onChange={(e) => {
              setCurrentUserId(e.target.value);
              const u = users.find((x) => x.id === e.target.value);
              if (u) showToast(`Beralih akun ke ${u.name} (${u.role})`, 'info');
            }}
            className="w-full text-xs bg-white border border-sky-200 rounded-lg px-2.5 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
          >
            {users
              .filter((u) => u.id === 'USR-01' && u.status === 'Aktif')
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.role}
                </option>
              ))}
          </select>
          <div className="text-[11px] text-slate-500 leading-relaxed pt-1 border-t border-sky-100/80">
            <p className="font-semibold text-sky-700">Metode Prototyping</p>
            <p>React.Vite</p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className="sticky top-0 z-30 h-20 bg-white/90 backdrop-blur border-b border-sky-100 px-4 sm:px-6 lg:px-8 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-sky-50 text-sky-600 hover:bg-sky-100 transition"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-800 leading-tight">
                {activeModuleObj?.label || 'Dashboard'}
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                Sistem Informasi Pemesanan Menu & Pengelolaan Stok — Warkop Mata Air
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-100 text-xs font-medium text-sky-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Sistem Aktif</span>
            </div>
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-500 to-sky-700 text-white font-bold text-sm flex items-center justify-center shadow-sm">
                {currentUser?.name?.charAt(0) || 'A'}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-bold text-slate-800">{currentUser?.name}</p>
                <p className="text-[11px] text-sky-600 font-medium">{currentUser?.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT BODY */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardModule
              transactions={transactions}
              ingredients={ingredients}
              menus={menus}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'menu' && (
            <MenuModule
              menus={menus}
              setMenus={setMenus}
              setRecipes={setRecipes}
              getMenuMetrics={getMenuMetrics}
              showToast={showToast}
            />
          )}

          {activeTab === 'pos' && (
            <PosModule
              menus={menus}
              ingredients={ingredients}
              recipes={recipes}
              onCheckout={handleCheckout}
              showToast={showToast}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsModule
              transactions={transactions}
              onUpdateStatus={handleUpdateTransactionStatus}
            />
          )}

          {activeTab === 'stock' && (
            <StockModule
              ingredients={ingredients}
              setIngredients={setIngredients}
              mutations={mutations}
              setMutations={setMutations}
              currentUserName={currentUser?.name || 'Admin'}
              showToast={showToast}
            />
          )}

          {activeTab === 'recipes' && (
            <RecipesModule
              menus={menus}
              ingredients={ingredients}
              recipes={recipes}
              setRecipes={setRecipes}
              getMenuMetrics={getMenuMetrics}
              showToast={showToast}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsModule
              transactions={transactions}
              mutations={mutations}
              ingredients={ingredients}
              exportToCSV={exportToCSV}
            />
          )}

          {activeTab === 'users' && (
            <UsersModule
              users={users}
              setUsers={setUsers}
              permissions={permissions}
              setPermissions={setPermissions}
              currentUserId={currentUserId}
              showToast={showToast}
            />
          )}
        </main>

        {/* FOOTER */}
        <footer className="mt-auto border-t border-sky-100 bg-white px-6 py-4 text-center sm:flex sm:items-center sm:justify-between text-xs text-slate-500 no-print">
          <p>
            <strong className="text-sky-700">Warkop Mata Air</strong> • Metode Prototyping • React & Vite
          </p>
          <p className="mt-1 sm:mt-0">Sistem Informasi Semester 3 • Hak Cipta © 2026</p>
        </footer>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border bg-white border-sky-200 text-slate-800 animate-bounce-short no-print">
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
          {toast.type === 'error' && <XCircle className="w-5 h-5 text-rose-500 shrink-0" />}
          {toast.type === 'info' && <Info className="w-5 h-5 text-sky-500 shrink-0" />}
          <span className="text-sm font-medium">{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 1. MODUL DASHBOARD
// ==========================================

interface DashboardModuleProps {
  transactions: Transaction[];
  ingredients: Ingredient[];
  menus: MenuItem[];
  onNavigate: (tab: ModuleId) => void;
}

function DashboardModule({ transactions, ingredients, menus, onNavigate }: DashboardModuleProps) {
  const todayKey = getLocalDateKey(new Date());
  const validTrx = useMemo(
    () => transactions.filter((t) => t.status !== 'Dibatalkan'),
    [transactions]
  );
  const todayTrx = useMemo(
    () => validTrx.filter((t) => getLocalDateKey(t.date) === todayKey),
    [validTrx, todayKey]
  );

  const totalSalesToday = todayTrx.reduce((sum, t) => sum + t.total, 0);
  const lowStockItems = ingredients.filter((i) => i.stock <= i.minStock);

  // Hitung Menu Terlaris
  const topMenuEntry = useMemo<[string, number]>(() => {
    const menuCount: Record<string, number> = {};
    validTrx.forEach((t) => {
      t.items.forEach((i) => {
        menuCount[i.name] = (menuCount[i.name] || 0) + i.qty;
      });
    });
    const sorted = Object.entries(menuCount).sort((a, b) => b[1] - a[1]);
    return sorted[0] || ['Belum Ada', 0];
  }, [validTrx]);

  // Data Grafik Penjualan 7 Hari Terakhir
  const weeklyData = useMemo(() => {
    const days: Array<{ name: string; penjualan: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = getLocalDateKey(d);
      const label = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
      const total = validTrx
        .filter((t) => getLocalDateKey(t.date) === dateKey)
        .reduce((sum, t) => sum + t.total, 0);
      days.push({ name: label, penjualan: total });
    }
    return days;
  }, [validTrx]);

  // Data Grafik Kategori Terlaris
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    validTrx.forEach((t) => {
      t.items.forEach((item) => {
        const m = menus.find((x) => x.id === item.menuId);
        const cat = m ? m.category : 'Lainnya';
        map[cat] = (map[cat] || 0) + item.qty;
      });
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [validTrx, menus]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-sky-100 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Penjualan Hari Ini</span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-3">{formatRupiah(totalSalesToday)}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> {todayTrx.length} transaksi tercatat hari ini
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-sky-100 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Transaksi</span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-3">{validTrx.length}</p>
          <p className="text-xs text-slate-500 mt-1">
            {transactions.filter((t) => t.status === 'Diproses').length} pesanan sedang diproses
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-sky-100 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Stok Menipis / Habis</span>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                lowStockItems.length > 0 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-3">{lowStockItems.length} Bahan</p>
          <button
            type="button"
            onClick={() => onNavigate('stock')}
            className="text-xs text-sky-600 hover:underline font-medium mt-1"
          >
            Lihat & lakukan restock →
          </button>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-sky-100 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Menu Terlaris</span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Coffee className="w-5 h-5" />
            </div>
          </div>
          <p className="text-lg font-bold text-slate-800 mt-3 truncate">{topMenuEntry[0]}</p>
          <p className="text-xs text-sky-600 font-medium mt-1">{topMenuEntry[1]} porsi terjual</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-sky-100 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800">Tren Penjualan Mingguan</h3>
              <p className="text-xs text-slate-500">Pendapatan 7 hari terakhir (Rupiah)</p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-sky-50 text-sky-700">
              7 Hari Terakhir
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v / 1000}k`}
                />
                <Tooltip
                  formatter={(value) => {
                    const num = Array.isArray(value) ? Number(value[0]) : Number(value ?? 0);
                    return [formatRupiah(num), 'Penjualan'];
                  }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #bae6fd', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="penjualan" stroke="#0284c7" strokeWidth={2.5} fill="url(#skyGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-xs">
          <div className="mb-4">
            <h3 className="font-bold text-slate-800">Kategori Menu Terlaris</h3>
            <p className="text-xs text-slate-500">Proporsi porsi terjual per kategori</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {categoryData.map((entry, idx) => (
                    <Cell key={`cell-${entry.name}-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #bae6fd', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Peringatan Stok */}
        <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-sky-50 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <AlertTriangle className="w-4.5 h-4.5 text-amber-500" />
              Peringatan Stok Bahan Baku
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('stock')}
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              Kelola Stok
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {lowStockItems.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">Semua stok bahan baku dalam kondisi aman.</div>
            ) : (
              lowStockItems.map((item) => {
                const status = getStockStatus(item.stock, item.minStock);
                return (
                  <div key={item.id} className="px-6 py-3.5 flex items-center justify-between hover:bg-sky-50/40">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        Batas min: {item.minStock} {item.unit}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-800">
                        {item.stock} {item.unit}
                      </p>
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          status === 'Habis' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Transaksi Terbaru */}
        <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-sky-50 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Receipt className="w-4.5 h-4.5 text-sky-500" />
              Transaksi Terbaru
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              Lihat Semua
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {transactions.slice(0, 5).map((trx) => (
              <div key={trx.id} className="px-6 py-3.5 flex items-center justify-between hover:bg-sky-50/40">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{trx.customer}</p>
                  <p className="text-xs text-slate-500">
                    {trx.id} • {trx.table}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-sky-700">{formatRupiah(trx.total)}</p>
                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      trx.status === 'Selesai'
                        ? 'bg-emerald-100 text-emerald-700'
                        : trx.status === 'Diproses'
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {trx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 2. MODUL MANAJEMEN MENU
// ==========================================

interface MenuModuleProps {
  menus: MenuItem[];
  setMenus: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  setRecipes: React.Dispatch<React.SetStateAction<RecipeMap>>;
  getMenuMetrics: (menuId: string) => MenuMetrics;
  showToast: (message: string, type?: ToastType) => void;
}

interface MenuFormState {
  name: string;
  category: MenuCategory;
  price: string;
  status: MenuStatus;
  desc: string;
}

function MenuModule({ menus, setMenus, setRecipes, getMenuMetrics, showToast }: MenuModuleProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);

  const [form, setForm] = useState<MenuFormState>({
    name: '',
    category: 'Kopi',
    price: '',
    status: 'Tersedia',
    desc: '',
  });

  const filtered = menus.filter((m) => {
    const matchSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.id.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'Semua' || m.category === category;
    return matchSearch && matchCat;
  });

  const openAdd = () => {
    setEditingMenu(null);
    setForm({ name: '', category: 'Kopi', price: '', status: 'Tersedia', desc: '' });
    setModalOpen(true);
  };

  const openEdit = (menu: MenuItem) => {
    setEditingMenu(menu);
    setForm({
      name: menu.name,
      category: menu.category,
      price: String(menu.price),
      status: menu.status,
      desc: menu.desc || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericPrice = Number(form.price);
    if (!form.name.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      showToast('Nama menu dan harga yang valid wajib diisi!', 'error');
      return;
    }

    if (editingMenu) {
      setMenus((prev) =>
        prev.map((m) =>
          m.id === editingMenu.id
            ? {
                ...m,
                name: form.name.trim(),
                category: form.category,
                price: numericPrice,
                status: form.status,
                desc: form.desc.trim(),
              }
            : m
        )
      );
      showToast(`Menu "${form.name.trim()}" berhasil diperbarui.`, 'success');
    } else {
      const newId = getNextSequentialId(
        'MN',
        menus.map((m) => m.id),
        2
      );
      setMenus((prev) => [
        {
          id: newId,
          name: form.name.trim(),
          category: form.category,
          price: numericPrice,
          status: form.status,
          desc: form.desc.trim(),
        },
        ...prev,
      ]);
      setRecipes((prev) => ({ ...prev, [newId]: [] }));
      showToast(`Menu "${form.name.trim()}" berhasil ditambahkan.`, 'success');
    }
    setModalOpen(false);
  };

  const handleDelete = (menu: MenuItem) => {
    setMenus((prev) => prev.filter((m) => m.id !== menu.id));
    setRecipes((prev) => {
      const next = { ...prev };
      delete next[menu.id];
      return next;
    });
    showToast(`Menu "${menu.name}" telah dihapus.`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-sky-100 shadow-xs flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama atau kode menu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 bg-slate-50/50"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryFilter)}
            className="text-sm border border-sky-200 rounded-xl px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Tambah Menu
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase tracking-wider border-b border-sky-100">
                <th className="px-5 py-3.5 font-bold">Kode</th>
                <th className="px-5 py-3.5 font-bold">Nama Menu</th>
                <th className="px-5 py-3.5 font-bold">Kategori</th>
                <th className="px-5 py-3.5 font-bold">Harga Jual</th>
                <th className="px-5 py-3.5 font-bold">Est. Porsi (Stok)</th>
                <th className="px-5 py-3.5 font-bold">Status</th>
                <th className="px-5 py-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    Tidak ada menu yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => {
                  const metrics = getMenuMetrics(m.id);
                  return (
                    <tr key={m.id} className="hover:bg-sky-50/30 transition">
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{m.id}</td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-800">{m.name}</p>
                        <p className="text-xs text-slate-500 truncate max-w-xs">{m.desc}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-100">
                          {m.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-800">{formatRupiah(m.price)}</td>
                      <td className="px-5 py-3.5 text-xs">
                        {metrics.maxPortions === null ? (
                          <span className="text-slate-400 italic">Resep belum diatur</span>
                        ) : (
                          <span className={`font-semibold ${metrics.maxPortions <= 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                            {metrics.maxPortions} porsi
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            m.status === 'Tersedia' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="p-2 rounded-lg text-sky-600 hover:bg-sky-100 transition"
                          title="Edit Menu"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(m)}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                          title="Hapus Menu"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah/Edit Menu */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-sky-100 overflow-hidden">
            <div className="px-6 py-4 bg-sky-600 text-white flex items-center justify-between">
              <h3 className="font-bold">{editingMenu ? 'Edit Menu' : 'Tambah Menu Baru'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="hover:bg-white/20 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Menu</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="Contoh: Kopi Susu Regal"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as MenuCategory })}
                    className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {MENU_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="15000"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status Ketersediaan</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as MenuStatus })}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="Tersedia">Tersedia</option>
                  <option value="Habis">Habis</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={form.desc}
                  onChange={(e) => setForm({ ...form, desc: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="Penjelasan komposisi menu..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white rounded-xl shadow-sm"
                >
                  Simpan Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3. MODUL PEMESANAN MENU (POS / KASIR)
// ==========================================

interface PosModuleProps {
  menus: MenuItem[];
  ingredients: Ingredient[];
  recipes: RecipeMap;
  onCheckout: (payload: CheckoutPayload) => Transaction;
  showToast: (message: string, type?: ToastType) => void;
}

function PosModule({ menus, ingredients, recipes, onCheckout, showToast }: PosModuleProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('Semua');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customer, setCustomer] = useState('');
  const [table, setTable] = useState('Meja 01');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [paidInput, setPaidInput] = useState('');

  // Hitung pemakaian bahan baku yang sedang dipesan di keranjang
  const reservedIngredients = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    cart.forEach((item) => {
      const recipe = recipes[item.id] || [];
      recipe.forEach((r) => {
        map[r.ingredientId] = (map[r.ingredientId] || 0) + r.qty * item.qty;
      });
    });
    return map;
  }, [cart, recipes]);

  // Hitung sisa porsi tambahan yang masih bisa dipesan dengan mempertimbangkan bahan di keranjang
  const getRemainingPortions = useCallback(
    (menuId: string): number | null => {
      const recipe = recipes[menuId] || [];
      if (recipe.length === 0) return null;

      let maxAdditional = Infinity;
      recipe.forEach((r) => {
        const ing = ingredients.find((i) => i.id === r.ingredientId);
        if (ing && r.qty > 0) {
          const remainingStock = Math.max(0, ing.stock - (reservedIngredients[ing.id] || 0));
          const possible = Math.floor(remainingStock / r.qty);
          if (possible < maxAdditional) maxAdditional = possible;
        }
      });

      return maxAdditional === Infinity ? 0 : maxAdditional;
    },
    [ingredients, recipes, reservedIngredients]
  );

  const filteredMenus = menus.filter((m) => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'Semua' || m.category === category;
    return matchSearch && matchCat;
  });

  const addToCart = (menu: MenuItem) => {
    if (menu.status === 'Habis') {
      showToast(`Menu "${menu.name}" sedang habis!`, 'error');
      return;
    }
    const remaining = getRemainingPortions(menu.id);
    if (remaining !== null && remaining <= 0) {
      showToast(`Stok bahan baku untuk "${menu.name}" tidak mencukupi!`, 'error');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.id === menu.id);
      if (existing) {
        return prev.map((i) => (i.id === menu.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...menu, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    if (delta > 0) {
      const remaining = getRemainingPortions(id);
      if (remaining !== null && remaining <= 0) {
        showToast('Stok bahan baku tidak mencukupi untuk menambah porsi lagi!', 'error');
        return;
      }
    }

    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((i) => i.qty > 0)
    );
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const paidNum = Number(paidInput) || 0;
  const change = paymentMethod === 'Tunai' ? paidNum - total : 0;

  const handlePay = () => {
    if (cart.length === 0) {
      showToast('Keranjang masih kosong!', 'error');
      return;
    }
    if (paymentMethod === 'Tunai' && paidNum < total) {
      showToast('Nominal uang tunai kurang dari total tagihan!', 'error');
      return;
    }
    onCheckout({ customer, table, paymentMethod, paid: paidNum, cartItems: cart });
    setCart([]);
    setCustomer('');
    setPaidInput('');
  };

  const paymentOptions: Array<{ id: PaymentMethod; icon: LucideIcon }> = [
    { id: 'QRIS', icon: QrCode },
    { id: 'Tunai', icon: Wallet },
    { id: 'Transfer', icon: CreditCard },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Katalog Menu */}
      <div className="xl:col-span-2 space-y-4">
        <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-xs flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari menu untuk ditambahkan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  category === c ? 'bg-sky-600 text-white shadow-sm' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMenus.map((m) => {
            const remaining = getRemainingPortions(m.id);
            const isOut = m.status === 'Habis' || (remaining !== null && remaining <= 0);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => addToCart(m)}
                disabled={isOut}
                className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between h-full ${
                  isOut
                    ? 'bg-slate-50 border-slate-200 opacity-65 cursor-not-allowed'
                    : 'bg-white border-sky-100 hover:border-sky-400 hover:shadow-md active:scale-[0.98]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">
                      {m.category}
                    </span>
                    {isOut ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                        Habis
                      </span>
                    ) : remaining !== null ? (
                      <span className="text-[10px] font-medium text-slate-500">Sisa ~{remaining}</span>
                    ) : null}
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm leading-snug">{m.name}</h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{m.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-bold text-sky-700 text-sm">{formatRupiah(m.price)}</span>
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      isOut ? 'bg-slate-200 text-slate-400' : 'bg-sky-500 text-white'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Keranjang Kasir */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-sm flex flex-col h-fit sticky top-24">
        <div className="px-5 py-4 border-b border-sky-100 bg-sky-600 text-white rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <h3 className="font-bold">Keranjang Pesanan</h3>
          </div>
          <span className="text-xs font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
            {cart.reduce((s, i) => s + i.qty, 0)} Item
          </span>
        </div>

        <div className="p-5 space-y-4">
          {/* Info Pelanggan */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Nama Pelanggan</label>
              <input
                type="text"
                placeholder="Nama..."
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-sky-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Nomor Meja</label>
              <select
                value={table}
                onChange={(e) => setTable(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-sky-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option>Meja 01</option>
                <option>Meja 02</option>
                <option>Meja 03</option>
                <option>Meja 04</option>
                <option>Meja 05</option>
                <option>Takeaway</option>
              </select>
            </div>
          </div>

          {/* Item List */}
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border-y border-slate-100 py-1">
            {cart.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-8">Belum ada menu dipilih.</p>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 truncate">{item.name}</p>
                    <p className="text-[11px] text-sky-600 font-semibold">{formatRupiah(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-sky-50 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      className="w-6 h-6 rounded bg-white text-sky-700 flex items-center justify-center shadow-2xs hover:bg-sky-100"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      className="w-6 h-6 rounded bg-sky-500 text-white flex items-center justify-center shadow-2xs hover:bg-sky-600"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Metode Bayar */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1.5">Metode Pembayaran</label>
            <div className="grid grid-cols-3 gap-2">
              {paymentOptions.map((pm) => {
                const Icon = pm.icon;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition ${
                      paymentMethod === pm.id
                        ? 'bg-sky-50 border-sky-500 text-sky-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {pm.id}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input Tunai */}
          {paymentMethod === 'Tunai' && (
            <div className="space-y-2 bg-sky-50/60 p-3 rounded-xl border border-sky-100">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Uang Diterima (Rp)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="Masukkan nominal..."
                  value={paidInput}
                  onChange={(e) => setPaidInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-bold border border-sky-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Kembalian:</span>
                <span className={`font-bold ${change < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {formatRupiah(Math.max(0, change))}
                </span>
              </div>
            </div>
          )}

          {/* Total */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-sm font-semibold text-slate-600">Total Tagihan</span>
            <span className="text-xl font-bold text-sky-700">{formatRupiah(total)}</span>
          </div>

          <button
            type="button"
            onClick={handlePay}
            className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-md shadow-sky-500/20 transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" /> Proses & Bayar Pesanan
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. MODUL MANAJEMEN TRANSAKSI
// ==========================================

interface TransactionsModuleProps {
  transactions: Transaction[];
  onUpdateStatus: (id: string, newStatus: TransactionStatus) => void;
}

function TransactionsModule({ transactions, onUpdateStatus }: TransactionsModuleProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatusFilter>('Semua');
  const [selectedTrxId, setSelectedTrxId] = useState<string | null>(null);

  const selectedTrx = useMemo(
    () => transactions.find((t) => t.id === selectedTrxId) || null,
    [transactions, selectedTrxId]
  );

  const filtered = transactions.filter((t) => {
    const matchSearch =
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.customer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'Semua' || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusTabs: TransactionStatusFilter[] = ['Semua', 'Diproses', 'Selesai', 'Dibatalkan'];

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-sky-100 shadow-xs flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari kode transaksi atau pelanggan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {statusTabs.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${
                statusFilter === st ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase tracking-wider border-b border-sky-100">
                <th className="px-5 py-3.5 font-bold">Kode / Waktu</th>
                <th className="px-5 py-3.5 font-bold">Pelanggan & Meja</th>
                <th className="px-5 py-3.5 font-bold">Keterangan / Detail Pesanan</th>
                <th className="px-5 py-3.5 font-bold">Metode</th>
                <th className="px-5 py-3.5 font-bold">Total</th>
                <th className="px-5 py-3.5 font-bold">Status</th>
                <th className="px-5 py-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    Tidak ada transaksi yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-sky-50/30">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-bold text-sky-700">{t.id}</p>
                      <p className="text-[11px] text-slate-500">{formatDateTime(t.date)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{t.customer}</p>
                      <p className="text-xs text-slate-500">{t.table}</p>
                    </td>
                    <td className="px-5 py-3.5 min-w-[230px]">
                      <p className="text-xs font-medium text-slate-700 leading-relaxed">
                        {t.items.map((item) => `${item.name} (${item.qty}x)`).join(', ')}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Kasir: {t.cashier}
                        {t.paymentMethod === 'Tunai' ? ` • Bayar ${formatRupiah(t.paid)}, Kembali ${formatRupiah(t.change)}` : ''}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-700">{t.paymentMethod}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-800">{formatRupiah(t.total)}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          t.status === 'Selesai'
                            ? 'bg-emerald-100 text-emerald-700'
                            : t.status === 'Diproses'
                              ? 'bg-sky-100 text-sky-700'
                              : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      {t.status === 'Diproses' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(t.id, 'Selesai')}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold"
                          >
                            Selesai
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(t.id, 'Dibatalkan')}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold"
                          >
                            Batal
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedTrxId(t.id)}
                        className="p-2 rounded-lg text-sky-600 hover:bg-sky-100 transition inline-flex items-center"
                        title="Lihat Struk"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Struk Siap Cetak */}
      {selectedTrx && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-sky-100 overflow-hidden">
            <div id="printable-area" className="p-6 text-slate-800 space-y-4">
              <div className="text-center border-b border-dashed border-slate-300 pb-4">
                <h3 className="font-bold text-lg text-sky-700">WARKOP MATA AIR</h3>
                <p className="text-[11px] text-slate-500">Jl. Segar Alami No. 12 • Telp: 0812-3456-7890</p>
                <p className="text-[11px] text-slate-500 mt-1">{formatDateTime(selectedTrx.date)}</p>
              </div>
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">No. Struk:</span>
                  <span className="font-mono font-bold">{selectedTrx.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pelanggan:</span>
                  <span className="font-semibold">
                    {selectedTrx.customer} ({selectedTrx.table})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kasir:</span>
                  <span>{selectedTrx.cashier}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="font-bold">{selectedTrx.status}</span>
                </div>
              </div>
              <div className="border-y border-dashed border-slate-300 py-3 space-y-2 text-xs">
                {selectedTrx.items.map((item, idx) => (
                  <div key={`${item.menuId}-${idx}`} className="flex justify-between">
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-slate-500">
                        {item.qty} x {formatRupiah(item.price)}
                      </p>
                    </div>
                    <p className="font-bold">{formatRupiah(item.qty * item.price)}</p>
                  </div>
                ))}
              </div>
              <div className="text-xs space-y-1">
                <div className="flex justify-between text-sm font-bold text-sky-800">
                  <span>TOTAL</span>
                  <span>{formatRupiah(selectedTrx.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Metode Bayar</span>
                  <span>{selectedTrx.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Dibayar</span>
                  <span>{formatRupiah(selectedTrx.paid)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kembalian</span>
                  <span>{formatRupiah(selectedTrx.change)}</span>
                </div>
              </div>
              <p className="text-center text-[11px] text-slate-400 pt-2">Terima kasih atas kunjungan Anda!</p>
            </div>
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex gap-2 justify-end no-print">
              <button
                type="button"
                onClick={() => setSelectedTrxId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white rounded-xl flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Cetak Struk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 5. MODUL PENGELOLAAN STOK BAHAN BAKU
// ==========================================

interface StockModuleProps {
  ingredients: Ingredient[];
  setIngredients: React.Dispatch<React.SetStateAction<Ingredient[]>>;
  mutations: StockMutation[];
  setMutations: React.Dispatch<React.SetStateAction<StockMutation[]>>;
  currentUserName: string;
  showToast: (message: string, type?: ToastType) => void;
}

function StockModule({ ingredients, setIngredients, mutations, setMutations, currentUserName, showToast }: StockModuleProps) {
  const [subTab, setSubTab] = useState<'list' | 'mutations'>('list');
  const [search, setSearch] = useState('');
  const [modalAdd, setModalAdd] = useState(false);
  const [modalRestock, setModalRestock] = useState<Ingredient | null>(null);

  const [newForm, setNewForm] = useState({ name: '', stock: '', unit: 'gram', minStock: '', costPerUnit: '' });
  const [restockQty, setRestockQty] = useState('');
  const [restockNote, setRestockNote] = useState('Restock supplier');

  const filtered = ingredients.filter(
    (i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.id.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddIngredient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newForm.name.trim()) {
      showToast('Nama bahan baku wajib diisi!', 'error');
      return;
    }
    const newId = getNextSequentialId(
      'BB',
      ingredients.map((i) => i.id),
      2
    );
    const item: Ingredient = {
      id: newId,
      name: newForm.name.trim(),
      stock: Math.max(0, Number(newForm.stock) || 0),
      unit: newForm.unit,
      minStock: Math.max(0, Number(newForm.minStock) || 0),
      costPerUnit: Math.max(0, Number(newForm.costPerUnit) || 0),
    };
    setIngredients((prev) => [item, ...prev]);
    if (item.stock > 0) {
      setMutations((prev) => [
        {
          id: `MT-${Date.now()}`,
          date: new Date().toISOString(),
          ingredientId: newId,
          type: 'Masuk',
          qty: item.stock,
          note: `Stok awal bahan baru: ${item.name} (${item.stock.toLocaleString('id-ID')} ${item.unit}, harga ${formatRupiah(item.costPerUnit)}/${item.unit}, batas min. ${item.minStock} ${item.unit}) • Oleh: ${currentUserName}`,
        },
        ...prev,
      ]);
    }
    setModalAdd(false);
    setNewForm({ name: '', stock: '', unit: 'gram', minStock: '', costPerUnit: '' });
    showToast(`Bahan baku "${item.name}" berhasil ditambahkan.`, 'success');
  };

  const handleRestock = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!modalRestock) return;
    const qty = Number(restockQty);
    if (!qty || qty <= 0) {
      showToast('Jumlah restock harus lebih dari 0!', 'error');
      return;
    }
    setIngredients((prev) =>
      prev.map((i) => (i.id === modalRestock.id ? { ...i, stock: i.stock + qty } : i))
    );
    setMutations((prev) => [
      {
        id: `MT-${Date.now()}`,
        date: new Date().toISOString(),
        ingredientId: modalRestock.id,
        type: 'Masuk',
        qty,
        note: `Restock ${modalRestock.name}: +${qty.toLocaleString('id-ID')} ${modalRestock.unit} (stok ${modalRestock.stock.toLocaleString('id-ID')} → ${(modalRestock.stock + qty).toLocaleString('id-ID')} ${modalRestock.unit}) • ${restockNote.trim() || 'Restock supplier'} • Oleh: ${currentUserName}`,
      },
      ...prev,
    ]);
    showToast(`Restock +${qty} ${modalRestock.unit} untuk "${modalRestock.name}" berhasil.`, 'success');
    setModalRestock(null);
    setRestockQty('');
    setRestockNote('Restock supplier');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        <div className="flex bg-white p-1 rounded-xl border border-sky-100 w-fit">
          <button
            type="button"
            onClick={() => setSubTab('list')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              subTab === 'list' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-sky-50'
            }`}
          >
            Daftar Bahan Baku
          </button>
          <button
            type="button"
            onClick={() => setSubTab('mutations')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              subTab === 'mutations' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-sky-50'
            }`}
          >
            Riwayat Mutasi ({mutations.length})
          </button>
        </div>
        {subTab === 'list' && (
          <div className="flex gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari bahan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-3 py-2 text-sm border border-sky-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <button
              type="button"
              onClick={() => setModalAdd(true)}
              className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm"
            >
              <Plus className="w-4 h-4" /> Bahan Baru
            </button>
          </div>
        )}
      </div>

      {subTab === 'list' ? (
        <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase tracking-wider border-b border-sky-100">
                  <th className="px-5 py-3.5 font-bold">Kode</th>
                  <th className="px-5 py-3.5 font-bold">Nama Bahan</th>
                  <th className="px-5 py-3.5 font-bold">Stok Saat Ini</th>
                  <th className="px-5 py-3.5 font-bold">Batas Min.</th>
                  <th className="px-5 py-3.5 font-bold">Harga/Satuan</th>
                  <th className="px-5 py-3.5 font-bold">Status</th>
                  <th className="px-5 py-3.5 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                      Tidak ada bahan baku yang sesuai pencarian.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => {
                    const status = getStockStatus(item.stock, item.minStock);
                    return (
                      <tr key={item.id} className="hover:bg-sky-50/30">
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{item.id}</td>
                        <td className="px-5 py-3.5 font-semibold text-slate-800">{item.name}</td>
                        <td className="px-5 py-3.5 font-bold text-sky-800">
                          {item.stock.toLocaleString('id-ID')}{' '}
                          <span className="font-normal text-slate-500">{item.unit}</span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {item.minStock} {item.unit}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {formatRupiah(item.costPerUnit)}/{item.unit}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              status === 'Aman'
                                ? 'bg-emerald-100 text-emerald-700'
                                : status === 'Menipis'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setModalRestock(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold transition"
                          >
                            <PackagePlus className="w-3.5 h-3.5" /> Restock
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase tracking-wider border-b border-sky-100">
                  <th className="px-5 py-3.5 font-bold">Waktu</th>
                  <th className="px-5 py-3.5 font-bold">Bahan Baku</th>
                  <th className="px-5 py-3.5 font-bold">Jenis</th>
                  <th className="px-5 py-3.5 font-bold">Jumlah</th>
                  <th className="px-5 py-3.5 font-bold">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {mutations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                      Belum ada riwayat mutasi stok.
                    </td>
                  </tr>
                ) : (
                  mutations.map((m) => {
                    const ing = ingredients.find((i) => i.id === m.ingredientId);
                    return (
                      <tr key={m.id} className="hover:bg-sky-50/30">
                        <td className="px-5 py-3 text-xs text-slate-500">{formatDateTime(m.date)}</td>
                        <td className="px-5 py-3 font-semibold text-slate-800">{ing ? ing.name : m.ingredientId}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                              m.type === 'Masuk' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {m.type === 'Masuk' ? (
                              <ArrowDownRight className="w-3 h-3" />
                            ) : (
                              <ArrowUpRight className="w-3 h-3" />
                            )}
                            {m.type}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-bold text-slate-800">
                          {m.type === 'Masuk' ? '+' : '-'}
                          {m.qty} {ing?.unit}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-600 min-w-[280px] leading-relaxed">{m.note}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tambah Bahan */}
      {modalAdd && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-sky-100 overflow-hidden">
            <div className="px-6 py-4 bg-sky-600 text-white flex justify-between items-center">
              <h3 className="font-bold">Tambah Bahan Baku Baru</h3>
              <button type="button" onClick={() => setModalAdd(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddIngredient} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Bahan</label>
                <input
                  type="text"
                  required
                  value={newForm.name}
                  onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stok Awal</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newForm.stock}
                    onChange={(e) => setNewForm({ ...newForm, stock: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Satuan</label>
                  <select
                    value={newForm.unit}
                    onChange={(e) => setNewForm({ ...newForm, unit: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                  >
                    <option value="gram">gram</option>
                    <option value="ml">ml</option>
                    <option value="butir">butir</option>
                    <option value="bungkus">bungkus</option>
                    <option value="lembar">lembar</option>
                    <option value="buah">buah</option>
                    <option value="kantong">kantong</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Batas Minimum</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newForm.minStock}
                    onChange={(e) => setNewForm({ ...newForm, minStock: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Harga per Satuan (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newForm.costPerUnit}
                    onChange={(e) => setNewForm({ ...newForm, costPerUnit: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalAdd(false)}
                  className="px-4 py-2 text-sm text-slate-600 rounded-xl hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold bg-sky-600 text-white rounded-xl hover:bg-sky-700"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Restock */}
      {modalRestock && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl border border-sky-100 overflow-hidden">
            <div className="px-6 py-4 bg-sky-600 text-white flex justify-between items-center">
              <h3 className="font-bold">Restock: {modalRestock.name}</h3>
              <button type="button" onClick={() => setModalRestock(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRestock} className="p-6 space-y-4">
              <p className="text-xs text-slate-500">
                Stok saat ini:{' '}
                <strong className="text-slate-800">
                  {modalRestock.stock} {modalRestock.unit}
                </strong>
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Jumlah Masuk ({modalRestock.unit})
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Catatan</label>
                <input
                  type="text"
                  value={restockNote}
                  onChange={(e) => setRestockNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalRestock(null)}
                  className="px-4 py-2 text-sm text-slate-600 rounded-xl hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold bg-sky-600 text-white rounded-xl hover:bg-sky-700"
                >
                  Simpan Restock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 6. MODUL RESEP & PEMAKAIAN BAHAN BAKU (BOM)
// ==========================================

interface RecipesModuleProps {
  menus: MenuItem[];
  ingredients: Ingredient[];
  recipes: RecipeMap;
  setRecipes: React.Dispatch<React.SetStateAction<RecipeMap>>;
  getMenuMetrics: (menuId: string) => MenuMetrics;
  showToast: (message: string, type?: ToastType) => void;
}

function RecipesModule({
  menus,
  ingredients,
  recipes,
  setRecipes,
  getMenuMetrics,
  showToast,
}: RecipesModuleProps) {
  const [selectedMenuId, setSelectedMenuId] = useState<string>(menus[0]?.id || '');
  const [addIngId, setAddIngId] = useState<string>(ingredients[0]?.id || '');
  const [addQty, setAddQty] = useState('');

  // Jaga agar pilihan menu & bahan tetap valid bila ada data yang dihapus
  useEffect(() => {
    if (menus.length > 0 && !menus.some((m) => m.id === selectedMenuId)) {
      setSelectedMenuId(menus[0].id);
    }
  }, [menus, selectedMenuId]);

  useEffect(() => {
    if (ingredients.length > 0 && !ingredients.some((i) => i.id === addIngId)) {
      setAddIngId(ingredients[0].id);
    }
  }, [ingredients, addIngId]);

  const selectedMenu = menus.find((m) => m.id === selectedMenuId);
  const currentRecipe = recipes[selectedMenuId] || [];
  const metrics: MenuMetrics = selectedMenu ? getMenuMetrics(selectedMenu.id) : { hpp: 0, maxPortions: null };

  const handleAddIngredientToRecipe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const qty = Number(addQty);
    if (!selectedMenuId || !addIngId || !qty || qty <= 0) {
      showToast('Pilih bahan dan masukkan takaran yang valid!', 'error');
      return;
    }

    setRecipes((prev) => {
      const list = prev[selectedMenuId] || [];
      const exists = list.find((item) => item.ingredientId === addIngId);
      const updated = exists
        ? list.map((item) => (item.ingredientId === addIngId ? { ...item, qty } : item))
        : [...list, { ingredientId: addIngId, qty }];
      return { ...prev, [selectedMenuId]: updated };
    });

    setAddQty('');
    showToast('Komposisi resep berhasil diperbarui!', 'success');
  };

  const handleRemoveFromRecipe = (ingredientId: string) => {
    setRecipes((prev) => ({
      ...prev,
      [selectedMenuId]: (prev[selectedMenuId] || []).filter((item) => item.ingredientId !== ingredientId),
    }));
    showToast('Bahan dihapus dari resep.', 'info');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Daftar Menu */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden h-fit">
        <div className="px-5 py-4 bg-sky-50 border-b border-sky-100">
          <h3 className="font-bold text-sky-900 text-sm">Pilih Menu Warkop</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {menus.map((m) => {
            const count = (recipes[m.id] || []).length;
            const isSelected = m.id === selectedMenuId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMenuId(m.id)}
                className={`w-full text-left px-5 py-3.5 flex items-center justify-between transition ${
                  isSelected ? 'bg-sky-500 text-white' : 'hover:bg-sky-50 text-slate-700'
                }`}
              >
                <div>
                  <p className="font-semibold text-sm">{m.name}</p>
                  <p className={`text-xs ${isSelected ? 'text-sky-100' : 'text-slate-400'}`}>{m.category}</p>
                </div>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-700'
                  }`}
                >
                  {count} bahan
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail Komposisi */}
      <div className="lg:col-span-2 space-y-6">
        {selectedMenu && (
          <>
            {/* Ringkasan HPP & Max Porsi */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-sky-100 shadow-xs">
                <p className="text-xs font-semibold text-slate-500">Harga Jual Menu</p>
                <p className="text-xl font-bold text-slate-800 mt-1">{formatRupiah(selectedMenu.price)}</p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-sky-100 shadow-xs">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <Calculator className="w-3.5 h-3.5 text-sky-500" /> Estimasi HPP (Modal)
                </p>
                <p className="text-xl font-bold text-sky-700 mt-1">{formatRupiah(metrics.hpp)}</p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-sky-100 shadow-xs">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-emerald-500" /> Maks. Porsi Saat Ini
                </p>
                <p
                  className={`text-xl font-bold mt-1 ${
                    metrics.maxPortions !== null && metrics.maxPortions <= 5 ? 'text-amber-600' : 'text-emerald-600'
                  }`}
                >
                  {metrics.maxPortions === null ? '-' : `${metrics.maxPortions} porsi`}
                </p>
              </div>
            </div>

            {/* Tabel Bahan Resep */}
            <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-sky-100">
                <h3 className="font-bold text-slate-800">Komposisi Resep: {selectedMenu.name}</h3>
                <p className="text-xs text-slate-500">
                  Setiap transaksi menu ini otomatis mengurangi stok sesuai takaran berikut.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase border-b border-sky-100">
                      <th className="px-6 py-3 font-bold">Bahan Baku</th>
                      <th className="px-6 py-3 font-bold">Takaran / Porsi</th>
                      <th className="px-6 py-3 font-bold">Subtotal Modal</th>
                      <th className="px-6 py-3 font-bold text-right">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {currentRecipe.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                          Belum ada bahan baku di resep ini.
                        </td>
                      </tr>
                    ) : (
                      currentRecipe.map((r) => {
                        const ing = ingredients.find((i) => i.id === r.ingredientId);
                        if (!ing) return null;
                        return (
                          <tr key={r.ingredientId}>
                            <td className="px-6 py-3.5 font-semibold text-slate-800">{ing.name}</td>
                            <td className="px-6 py-3.5 font-bold text-sky-700">
                              {r.qty} {ing.unit}
                            </td>
                            <td className="px-6 py-3.5 text-slate-600">{formatRupiah(r.qty * ing.costPerUnit)}</td>
                            <td className="px-6 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveFromRecipe(r.ingredientId)}
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Form Tambah Bahan ke Resep */}
              <form
                onSubmit={handleAddIngredientToRecipe}
                className="p-5 bg-sky-50/50 border-t border-sky-100 flex flex-col sm:flex-row gap-3"
              >
                <select
                  value={addIngId}
                  onChange={(e) => setAddIngId(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border border-sky-200 rounded-xl bg-white"
                >
                  {ingredients.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} (satuan: {i.unit})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  required
                  placeholder="Takaran..."
                  value={addQty}
                  onChange={(e) => setAddQty(e.target.value)}
                  className="w-full sm:w-32 px-3 py-2 text-sm border border-sky-200 rounded-xl bg-white"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm whitespace-nowrap"
                >
                  + Tambah / Ubah
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 7. MODUL LAPORAN
// ==========================================

interface ReportsModuleProps {
  transactions: Transaction[];
  mutations: StockMutation[];
  ingredients: Ingredient[];
  exportToCSV: (filename: string, headers: string[], rows: Array<Array<string | number>>) => void;
}

function ReportsModule({ transactions, mutations, ingredients, exportToCSV }: ReportsModuleProps) {
  const [period, setPeriod] = useState<ReportPeriod>('all');
  const [reportTab, setReportTab] = useState<ReportTab>('sales');

  const filterByDate = useCallback(
    (isoDate: string): boolean => {
      if (period === 'all') return true;
      const d = new Date(isoDate);
      const now = new Date();
      const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
      if (period === 'today') return getLocalDateKey(d) === getLocalDateKey(now);
      if (period === '7d') return diffDays >= 0 && diffDays <= 7;
      if (period === '30d') return diffDays >= 0 && diffDays <= 30;
      return true;
    },
    [period]
  );

  const filteredTrx = useMemo(
    () => transactions.filter((t) => t.status !== 'Dibatalkan' && filterByDate(t.date)),
    [transactions, filterByDate]
  );
  const filteredMutations = useMemo(
    () => mutations.filter((m) => filterByDate(m.date)),
    [mutations, filterByDate]
  );

  const totalRevenue = filteredTrx.reduce((sum, t) => sum + t.total, 0);

  // Menu Terlaris Data
  const topMenus = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number }> = {};
    filteredTrx.forEach((t) => {
      t.items.forEach((i) => {
        if (!map[i.name]) map[i.name] = { name: i.name, qty: 0, revenue: 0 };
        map[i.name].qty += i.qty;
        map[i.name].revenue += i.qty * i.price;
      });
    });
    return Object.values(map).sort((a, b) => b.qty - a.qty);
  }, [filteredTrx]);

  const handleExport = () => {
    if (reportTab === 'sales') {
      exportToCSV(
        'laporan_penjualan_warkop_mata_air.csv',
        ['Kode Transaksi', 'Tanggal', 'Pelanggan', 'Metode', 'Total'],
        filteredTrx.map((t) => [t.id, formatDateTime(t.date), t.customer, t.paymentMethod, t.total])
      );
    } else if (reportTab === 'stock') {
      exportToCSV(
        'laporan_mutasi_stok_warkop_mata_air.csv',
        ['Tanggal', 'Bahan Baku', 'Jenis', 'Jumlah', 'Keterangan'],
        filteredMutations.map((m) => {
          const ing = ingredients.find((i) => i.id === m.ingredientId);
          return [
            formatDateTime(m.date),
            ing?.name || m.ingredientId,
            m.type,
            `${m.qty} ${ing?.unit || ''}`.trim(),
            m.note,
          ];
        })
      );
    } else {
      exportToCSV(
        'laporan_menu_terlaris_warkop_mata_air.csv',
        ['Nama Menu', 'Porsi Terjual', 'Total Pendapatan'],
        topMenus.map((m) => [m.name, m.qty, m.revenue])
      );
    }
  };

  const reportTabs: Array<{ id: ReportTab; label: string }> = [
    { id: 'sales', label: 'Laporan Penjualan' },
    { id: 'stock', label: 'Pemakaian Stok' },
    { id: 'top', label: 'Menu Terlaris' },
  ];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-sky-100 shadow-xs flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center no-print">
        <div className="flex flex-wrap gap-2">
          {reportTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReportTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                reportTab === tab.id ? 'bg-sky-600 text-white shadow-sm' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as ReportPeriod)}
            className="text-xs font-semibold border border-sky-200 rounded-xl px-3 py-2 bg-white"
          >
            <option value="today">Hari Ini</option>
            <option value="7d">7 Hari Terakhir</option>
            <option value="30d">Bulan Ini</option>
            <option value="all">Semua Periode</option>
          </select>
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-sm"
          >
            <Printer className="w-4 h-4" /> Cetak
          </button>
        </div>
      </div>

      {/* Area Cetak Laporan */}
      <div id="printable-area" className="bg-white rounded-2xl border border-sky-100 shadow-xs p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-sky-100 pb-4 gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              {reportTab === 'sales'
                ? 'Laporan Penjualan'
                : reportTab === 'stock'
                  ? 'Laporan Pemakaian & Mutasi Stok'
                  : 'Laporan Menu Terlaris'}
            </h3>
            <p className="text-xs text-slate-500">
              Warkop Mata Air • Dicetak pada {formatDateTime(new Date().toISOString())}
            </p>
          </div>
          {reportTab === 'sales' && (
            <div className="bg-sky-50 border border-sky-100 px-4 py-2 rounded-xl text-right">
              <p className="text-[11px] text-sky-600 font-semibold">Total Pendapatan</p>
              <p className="text-lg font-bold text-sky-800">{formatRupiah(totalRevenue)}</p>
            </div>
          )}
        </div>

        {reportTab === 'sales' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase border-b border-sky-100">
                  <th className="px-4 py-3 font-bold">Kode</th>
                  <th className="px-4 py-3 font-bold">Tanggal</th>
                  <th className="px-4 py-3 font-bold">Pelanggan</th>
                  <th className="px-4 py-3 font-bold">Metode</th>
                  <th className="px-4 py-3 font-bold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTrx.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada data penjualan pada periode ini.
                    </td>
                  </tr>
                ) : (
                  filteredTrx.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3 font-mono text-xs">{t.id}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(t.date)}</td>
                      <td className="px-4 py-3 font-medium">{t.customer}</td>
                      <td className="px-4 py-3 text-xs">{t.paymentMethod}</td>
                      <td className="px-4 py-3 text-right font-bold">{formatRupiah(t.total)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {reportTab === 'stock' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase border-b border-sky-100">
                  <th className="px-4 py-3 font-bold">Waktu</th>
                  <th className="px-4 py-3 font-bold">Bahan Baku</th>
                  <th className="px-4 py-3 font-bold">Jenis</th>
                  <th className="px-4 py-3 font-bold">Jumlah</th>
                  <th className="px-4 py-3 font-bold">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMutations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada data mutasi stok pada periode ini.
                    </td>
                  </tr>
                ) : (
                  filteredMutations.map((m) => {
                    const ing = ingredients.find((i) => i.id === m.ingredientId);
                    return (
                      <tr key={m.id}>
                        <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(m.date)}</td>
                        <td className="px-4 py-3 font-semibold">{ing?.name || m.ingredientId}</td>
                        <td className="px-4 py-3 text-xs font-bold">{m.type}</td>
                        <td className="px-4 py-3 font-bold">
                          {m.qty} {ing?.unit}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 min-w-[280px] leading-relaxed">{m.note}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {reportTab === 'top' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase border-b border-sky-100">
                    <th className="px-4 py-3 font-bold">Menu</th>
                    <th className="px-4 py-3 font-bold">Terjual</th>
                    <th className="px-4 py-3 font-bold text-right">Pendapatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topMenus.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-slate-400">
                        Belum ada data penjualan menu pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    topMenus.map((m) => (
                      <tr key={m.name}>
                        <td className="px-4 py-3 font-semibold">{m.name}</td>
                        <td className="px-4 py-3 font-bold text-sky-700">{m.qty} porsi</td>
                        <td className="px-4 py-3 text-right font-semibold">{formatRupiah(m.revenue)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topMenus.slice(0, 6)} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="qty" fill="#0ea5e9" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 8. MODUL MANAJEMEN PENGGUNA & HAK AKSES
// ==========================================

interface UsersModuleProps {
  users: UserAccount[];
  setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  permissions: PermissionsMap;
  setPermissions: React.Dispatch<React.SetStateAction<PermissionsMap>>;
  currentUserId: string;
  showToast: (message: string, type?: ToastType) => void;
}

interface UserFormState {
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
}

function UsersModule({
  users,
  setUsers,
  permissions,
  setPermissions,
  currentUserId,
  showToast,
}: UsersModuleProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<UserFormState>({ name: '', email: '', role: 'Kasir', status: 'Aktif' });

  const handleAddUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    if (!trimmedName || !trimmedEmail) {
      showToast('Nama dan email pengguna wajib diisi!', 'error');
      return;
    }
    const newId = getNextSequentialId(
      'USR',
      users.map((u) => u.id),
      2
    );
    setUsers((prev) => [...prev, { id: newId, name: trimmedName, email: trimmedEmail, role: form.role, status: form.status }]);
    setModalOpen(false);
    setForm({ name: '', email: '', role: 'Kasir', status: 'Aktif' });
    showToast(`Pengguna "${trimmedName}" berhasil ditambahkan.`, 'success');
  };

  const toggleUserStatus = (id: string) => {
    if (id === currentUserId) {
      showToast('Tidak dapat menonaktifkan akun yang sedang digunakan!', 'error');
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === 'Aktif' ? 'Nonaktif' : 'Aktif' } : u))
    );
    showToast('Status pengguna diperbarui.', 'info');
  };

  const deleteUser = (id: string, name: string) => {
    if (id === currentUserId) {
      showToast('Tidak dapat menghapus akun yang sedang aktif!', 'error');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== id));
    showToast(`Pengguna "${name}" dihapus.`, 'info');
  };

  const togglePermission = (role: Role, modId: ModuleId) => {
    if (role === 'Admin/Owner' && modId === 'users') {
      showToast('Admin/Owner harus tetap memiliki akses ke Manajemen Pengguna.', 'error');
      return;
    }
    setPermissions((prev) => {
      const current = prev[role] || [];
      const exists = current.includes(modId);
      const updated = exists ? current.filter((x) => x !== modId) : [...current, modId];
      return { ...prev, [role]: updated };
    });
    showToast(`Hak akses modul diperbarui untuk role ${role}.`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Daftar Pengguna */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-sky-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-800">Daftar Pengguna Sistem</h3>
            <p className="text-xs text-slate-500">Kelola akun staff Warkop Mata Air</p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-sm w-fit"
          >
            <Plus className="w-4 h-4" /> Tambah Pengguna
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase border-b border-sky-100">
                <th className="px-6 py-3.5 font-bold">Nama</th>
                <th className="px-6 py-3.5 font-bold">Email</th>
                <th className="px-6 py-3.5 font-bold">Role</th>
                <th className="px-6 py-3.5 font-bold">Status</th>
                <th className="px-6 py-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-sky-50/30">
                  <td className="px-6 py-3.5 font-semibold text-slate-800">
                    {u.name}{' '}
                    {u.id === currentUserId && (
                      <span className="ml-1 text-[10px] bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">Anda</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-500">{u.email}</td>
                  <td className="px-6 py-3.5">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-100">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleUserStatus(u.id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${
                        u.status === 'Aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {u.status}
                    </button>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteUser(u.id, u.name)}
                      className="p-2 rounded-lg text-rose-500 hover:bg-rose-50"
                      title="Hapus Pengguna"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Matriks Hak Akses (RBAC) */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-sky-100">
          <h3 className="font-bold text-slate-800">Matriks Hak Akses (Role-Based Access Control)</h3>
          <p className="text-xs text-slate-500">
            Centang modul yang diizinkan untuk setiap peran. Coba ubah lalu beralih akun di sidebar kiri bawah!
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-sky-50/70 text-sky-900 text-xs uppercase border-b border-sky-100">
                <th className="px-6 py-3.5 font-bold">Modul Sistem</th>
                {ROLES.map((r) => (
                  <th key={r} className="px-6 py-3.5 font-bold text-center">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MODULES.map((m) => (
                <tr key={m.id} className="hover:bg-sky-50/30">
                  <td className="px-6 py-3 font-medium text-slate-700">{m.label}</td>
                  {ROLES.map((r) => {
                    const checked = (permissions[r] || []).includes(m.id);
                    return (
                      <td key={r} className="px-6 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => togglePermission(r, m.id)}
                          className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition ${
                            checked
                              ? 'bg-sky-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Pengguna */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-sky-100 overflow-hidden">
            <div className="px-6 py-4 bg-sky-600 text-white flex justify-between items-center">
              <h3 className="font-bold">Tambah Pengguna Baru</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Role / Jabatan</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                  className="w-full px-3 py-2 text-sm border border-sky-200 rounded-xl"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 rounded-xl hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold bg-sky-600 text-white rounded-xl hover:bg-sky-700"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
