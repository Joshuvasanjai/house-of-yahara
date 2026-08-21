import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingCart,
  Users,
  Boxes,
  BarChart3,
  ArrowLeft,
  Settings,
  Palette,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../hooks/useToast";
import { ToastContainer } from "../components/ToastContainer";
import { DashboardTab } from "../components/admin/DashboardTab";
import { ProductsTab } from "../components/admin/ProductsTab";
import { CategoriesTab } from "../components/admin/CategoriesTab";
import { OrdersTab } from "../components/admin/OrdersTab";
import { CustomersTab } from "../components/admin/CustomersTab";
import { InventoryTab } from "../components/admin/InventoryTab";
import { AnalyticsTab } from "../components/admin/AnalyticsTab";
import { SettingsTab } from "../components/admin/SettingsTab";
import AppearanceTab from "../components/admin/AppearanceTab";

type Tab =
  | "dashboard"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "inventory"
  | "analytics"
  | "settings"
  | "appearance";

const NAV: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: "products", label: "Products", icon: <Package className="h-4 w-4" /> },
  { id: "categories", label: "Categories", icon: <Tag className="h-4 w-4" /> },
  { id: "orders", label: "Orders", icon: <ShoppingCart className="h-4 w-4" /> },
  { id: "customers", label: "Customers", icon: <Users className="h-4 w-4" /> },
  { id: "inventory", label: "Inventory", icon: <Boxes className="h-4 w-4" /> },
  { id: "analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
  { id: "settings", label: "Settings", icon: <Settings className="h-4 w-4" /> },
  { id: "appearance", label: "Appearance", icon: <Palette className="h-4 w-4" /> },
];

export default function AdminPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const { profile } = useAuth();
  const [tab, setTab] = useState<Tab>("dashboard");
  const { toasts, show, dismiss } = useToast();

  if (!profile?.is_admin) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p className="text-[var(--color-secondaryText)]">Admin access required.</p>
        <button onClick={() => onNavigate("/")} className="btn-primary mt-4">Back to home</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)] transition-colors">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="lg:w-64 lg:flex-shrink-0 lg:border-r border-[var(--color-border)] lg:bg-[var(--color-card)]">
          <div className="sticky top-0 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="font-serif text-4xl font-bold text-[var(--color-heading)] dark:text-white">Admin Panel</p>
                <p className="text-xs text-ink-400">House of Yahara</p>
              </div>
              <button onClick={() => onNavigate("/")} className="btn-ghost p-2 lg:hidden" aria-label="Back to store">
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {NAV.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className={`flex flex-shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${tab === n.id
                    ? "bg-ink-900 text-ink-50"
                    : "text-ink-600 dark:text-gray-400 hover:bg-ink-100 dark:bg-gray-800"
                    }`}
                >
                  {n.icon}
                  <span>{n.label}</span>
                </button>
              ))}
            </nav>
            <button onClick={() => onNavigate("/")} className="mt-4 hidden w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--color-secondaryText)] transition-all hover:bg-ink-100 dark:bg-gray-800 lg:flex">
              <ArrowLeft className="h-4 w-4" />
              Back to store
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6 lg:p-10">
          <div className="mb-8">
            <h1 className="font-serif text-3xl font-semibold capitalize text-[var(--color-heading)] dark:text-white">{tab}</h1>
            <p className="mt-1 text-sm text-[var(--color-secondaryText)]">
              {tab === "dashboard" && "Overview of your store performance."}
              {tab === "products" && "Manage your product catalog."}
              {tab === "categories" && "Organize products into categories."}
              {tab === "orders" && "View and manage customer orders."}
              {tab === "customers" && "View and manage customer accounts."}
              {tab === "inventory" && "Track and update stock levels."}
              {tab === "analytics" && "Sales performance and insights."}
              {tab === "settings" && "Manage your website settings and contact information."}
              {tab === "appearance" && "Customize your website colors, fonts, background, and themes."}
            </p>
          </div>

          {tab === "dashboard" && <DashboardTab />}
          {tab === "products" && <ProductsTab onToast={show} />}
          {tab === "categories" && <CategoriesTab onToast={show} />}
          {tab === "orders" && <OrdersTab onToast={show} />}
          {tab === "customers" && <CustomersTab onToast={show} />}
          {tab === "inventory" && <InventoryTab onToast={show} />}
          {tab === "analytics" && <AnalyticsTab />}
          {tab === "settings" && <SettingsTab onToast={show} />}
          {tab === "appearance" && <AppearanceTab onToast={show} />}
        </main>
      </div>

      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </div>
  );
}
