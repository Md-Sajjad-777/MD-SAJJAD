import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Utensils, 
  ClipboardList, 
  Menu as MenuIcon, 
  Plus, 
  ShoppingCart, 
  CheckCircle2, 
  Clock, 
  XCircle,
  TrendingUp,
  Store,
  ChevronRight,
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Category, MenuItem, Order, OrderItem } from './types';

// Components
const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }: { activeTab: string, setActiveTab: (tab: any) => void, isOpen: boolean, setIsOpen: (val: boolean) => void }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'POS / New Order', icon: ShoppingCart },
    { id: 'orders', label: 'All Orders', icon: ClipboardList },
    { id: 'menu', label: 'Menu Manager', icon: Utensils },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={`w-64 bg-slate-900 text-slate-300 h-screen fixed left-0 top-0 flex flex-col border-r border-slate-800 z-50 transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white">LB</div>
            <div className="leading-none">
              <h1 className="text-white font-semibold">Lumière Bistro</h1>
              <span className="text-[10px] uppercase tracking-wider opacity-50 font-bold">Management System</span>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-slate-500 hover:text-white">
            <XCircle size={20} />
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                if (window.innerWidth < 1024) setIsOpen(false);
              }}
              className={`w-full nav-item ${
                activeTab === tab.id 
                ? 'nav-item-active' 
                : 'nav-item-inactive'
              }`}
            >
              <tab.icon size={18} />
              <span className="font-semibold">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-800 bg-slate-950/30">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[11px] font-mono text-slate-500">SQL_DB: LOCALHOST:3000</span>
          </div>
          <p className="text-[10px] opacity-40 font-bold">V1.4.2-STABLE (OFFLINE)</p>
        </div>
      </aside>
    </>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch('/api/stats').then(res => res.json()).then(setStats);
  }, []);

  if (!stats) return <div className="p-8 text-slate-500 font-bold uppercase tracking-widest text-xs">Synchronizing local data...</div>;

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="card p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Revenue Today</p>
          <p className="text-2xl font-bold mt-1 text-slate-900">৳{stats.totalSales.toLocaleString()}</p>
          <div className="mt-2 text-xs text-emerald-600 font-medium font-bold">↑ 12% from yesterday</div>
        </div>
        
        <div className="card p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Orders</p>
          <p className="text-2xl font-bold mt-1 text-slate-900">{stats.orderCount}</p>
          <div className="mt-2 text-xs text-slate-400 font-medium font-bold">All-time tickets</div>
        </div>

        <div className="card p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Table Occupancy</p>
          <p className="text-2xl font-bold mt-1 text-slate-900">67%</p>
          <div className="w-full bg-slate-100 h-1.5 mt-3 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full w-[67%]"></div>
          </div>
        </div>

        <div className="card p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Server Status</p>
          <p className="text-2xl font-bold mt-1 text-emerald-600 font-bold">OPTIMAL</p>
          <div className="mt-2 text-xs text-slate-400 font-medium italic">Local SQLite Active</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-700">Top Performing Dishes</h3>
          </div>
          <div className="p-6 space-y-4">
            {stats.popularItems.map((item: any) => (
              <div key={item.name} className="flex items-center justify-between border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                <span className="text-slate-700 font-medium">{item.name}</span>
                <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ring-1 ring-indigo-200/50">{item.count} orders</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-700">Live Activity Feed</h3>
          </div>
          <div className="p-4 space-y-4">
            {[ 
              { title: 'Payment Success', desc: 'Table #12 • ৳1,540 • 2m ago', color: 'bg-emerald-100 text-emerald-600', short: 'PD' },
              { title: 'New Order', desc: 'Table #01 • 3 items • 5m ago', color: 'bg-blue-100 text-blue-600', short: 'NO' },
            ].map((activity, i) => (
              <div key={i} className="flex gap-3 items-start border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                <div className={`h-8 w-8 rounded flex items-center justify-center text-[10px] font-bold ${activity.color}`}>{activity.short}</div>
                <div>
                  <p className="text-xs font-bold">{activity.title}</p>
                  <p className="text-[10px] text-slate-500 font-medium">{activity.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const POS = () => {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [table, setTable] = useState(1);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/menu').then(res => res.json()).then(setMenu);
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menu_item_id === item.id);
      if (existing) {
        return prev.map(i => i.menu_item_id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menu_item_id: item.id, name: item.name, quantity: 1, price: item.price }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.menu_item_id === itemId);
      if (existing?.quantity === 1) return prev.filter(i => i.menu_item_id !== itemId);
      return prev.map(i => i.menu_item_id === itemId ? { ...i, quantity: i.quantity - 1 } : i);
    });
  };

  const submitOrder = async () => {
    if (cart.length === 0) return;
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table_number: table, items: cart })
    });
    setCart([]);
    alert('Order submitted successfully!');
  };

  const filteredMenu = activeCategory 
    ? menu.filter(item => item.category_id === activeCategory)
    : menu;

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="flex flex-col lg:flex-row lg:h-[calc(100vh-4rem)] gap-4 md:gap-6 p-4 md:p-6 overflow-hidden">
      {/* Menu Area */}
      <div className="flex-1 space-y-4 md:space-y-6 overflow-y-auto min-h-0">
        <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-none">
          <button 
            onClick={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-md whitespace-nowrap transition-colors text-sm font-semibold ${!activeCategory ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-md whitespace-nowrap transition-colors text-sm font-semibold ${activeCategory === cat.id ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredMenu.map(item => (
            <button 
              key={item.id}
              onClick={() => addToCart(item)}
              className="card p-5 text-left hover:border-indigo-500 hover:ring-1 hover:ring-indigo-500/20 transition-all group relative active:scale-[0.98]"
            >
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-bold text-slate-800">{item.name}</h4>
                <p className="text-indigo-600 font-bold">৳{item.price}</p>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{item.description}</p>
              <div className="mt-4 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] uppercase font-bold text-indigo-500 tracking-wider">Click to add</span>
                <div className="bg-indigo-50 text-indigo-600 p-1.5 rounded-lg"><Plus size={14} /></div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Cart Area */}
      <div className="w-full lg:w-96 shrink-0 card flex flex-col bg-white border-slate-200 lg:h-full max-h-[500px] lg:max-h-none">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-slate-700 flex items-center gap-2">
            <ShoppingCart size={18} className="text-indigo-500" /> New Order Ticket
          </h3>
          <div className="mt-4 flex items-center gap-3">
            <label className="text-[10px] uppercase font-bold text-slate-400 whitespace-nowrap">Table Assignment</label>
            <input 
              type="number" 
              value={table} 
              onChange={e => setTable(parseInt(e.target.value))}
              className="w-full bg-white border border-slate-200 rounded-md px-3 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500/10 font-mono font-bold text-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-3 opacity-60">
              <div className="bg-slate-50 p-4 rounded-full"><Utensils size={32} /></div>
              <p className="text-xs font-bold uppercase tracking-widest">Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.menu_item_id} className="flex justify-between items-center bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                <div>
                  <p className="font-bold text-xs text-slate-800">{item.name}</p>
                  <p className="text-[10px] font-bold text-indigo-500">৳{item.price}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => removeFromCart(item.menu_item_id)} className="w-7 h-7 rounded border bg-white flex items-center justify-center hover:bg-slate-100 text-slate-600">-</button>
                  <span className="font-bold text-xs w-4 text-center">{item.quantity}</span>
                  <button onClick={() => addToCart({ id: item.menu_item_id, name: item.name, price: item.price } as MenuItem)} className="w-7 h-7 rounded border bg-white flex items-center justify-center hover:bg-slate-100 text-slate-600">+</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-5 bg-slate-50 border-t border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Bill</span>
            <span className="text-xl font-bold text-slate-900">৳{total.toLocaleString()}</span>
          </div>
          <button 
            disabled={cart.length === 0}
            onClick={submitOrder}
            className="w-full bg-indigo-600 text-white font-bold py-3 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:bg-slate-300 transition-all shadow-md shadow-indigo-200 active:scale-[0.98]"
          >
            Submit to Kitchen
          </button>
        </div>
      </div>
    </div>
  );
};

const OrdersList = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = () => {
    fetch('/api/orders').then(res => res.json()).then(setOrders);
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // Auto refresh
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    fetchOrders();
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'preparing': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'served': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'paid': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'cancelled': return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold">Orders Management</h2>
        <button onClick={fetchOrders} className="text-sm border px-3 py-1 rounded bg-white hover:bg-slate-50">Refresh</button>
      </div>

      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.id} className="card p-6 flex flex-wrap gap-6 items-center justify-between">
            <div className="flex gap-8">
              <div>
                <p className="text-xs text-slate-500 uppercase font-bold">Order ID</p>
                <p className="font-mono pt-1 text-lg">#{order.id.toString().padStart(4, '0')}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-bold">Table</p>
                <p className="pt-1 text-lg font-bold">{order.table_number}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Bill Amount</p>
                <p className="pt-1 text-lg font-bold text-slate-900">৳{order.total_price.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-bold">Status</p>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mt-1 ${getStatusStyle(order.status)}`}>
                  {order.status.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              {order.status === 'pending' && (
                <button onClick={() => updateStatus(order.id, 'preparing')} className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-600">
                  <Clock size={16} /> Prepare
                </button>
              )}
              {order.status === 'preparing' && (
                <button onClick={() => updateStatus(order.id, 'served')} className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-purple-600">
                  <CheckCircle2 size={16} /> Mark Served
                </button>
              )}
              {order.status === 'served' && (
                <button onClick={() => updateStatus(order.id, 'paid')} className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-emerald-600">
                  <ShoppingCart size={16} /> Complete Payment
                </button>
              )}
              {['pending', 'preparing'].includes(order.status) && (
                <button onClick={() => updateStatus(order.id, 'cancelled')} className="bg-white border-rose-200 text-rose-500 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-rose-50">
                  <XCircle size={16} /> Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MenuManager = () => {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '', category_id: 1 });

  const fetchData = () => {
    fetch('/api/menu').then(res => res.json()).then(setMenu);
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  };

  useEffect(fetchData, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newItem, price: parseFloat(newItem.price) })
    });
    setNewItem({ name: '', description: '', price: '', category_id: 1 });
    setShowAdd(false);
    fetchData();
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold">Restaurant Menu</h2>
        <button 
          onClick={() => setShowAdd(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} /> Add Dish
        </button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8 card p-6 bg-slate-50 border-orange-200 ring-1 ring-orange-200/50"
          >
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input 
                required
                placeholder="Dish Name"
                className="bg-white border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500/20"
                value={newItem.name}
                onChange={e => setNewItem({...newItem, name: e.target.value})}
              />
              <input 
                required
                placeholder="Description"
                className="bg-white border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500/20"
                value={newItem.description}
                onChange={e => setNewItem({...newItem, description: e.target.value})}
              />
              <input 
                required
                type="number"
                step="0.01"
                placeholder="Price"
                className="bg-white border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500/20"
                value={newItem.price}
                onChange={e => setNewItem({...newItem, price: e.target.value})}
              />
              <div className="flex gap-2">
                <select 
                  className="flex-1 bg-white border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500/20"
                  value={newItem.category_id}
                  onChange={e => setNewItem({...newItem, category_id: parseInt(e.target.value)})}
                >
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button type="submit" className="bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-emerald-600">Save</button>
                <button type="button" onClick={() => setShowAdd(false)} className="bg-slate-200 text-slate-600 px-4 py-2 rounded-lg font-bold hover:bg-slate-300">X</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="card overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Item</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Category</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Description</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {menu.map(item => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-800">{item.name}</td>
                <td className="px-6 py-4">
                  <span className="bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-tight ring-1 ring-indigo-200/50">
                    {item.category_name}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-500 leading-relaxed font-medium">{item.description}</td>
                <td className="px-6 py-4 text-right font-bold text-slate-900">৳{item.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
      />
      
      <main className={`min-h-screen flex flex-col transition-all duration-300 ${isSidebarOpen ? 'lg:pl-64' : 'lg:pl-64'}`}>
        <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shadow-sm z-30 sticky top-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 className="text-base md:text-lg font-semibold text-slate-800 leading-tight">
                {activeTab === 'dashboard' && 'Floor Overview'}
                {activeTab === 'pos' && 'Point of Sale'}
                {activeTab === 'orders' && 'Tickets & Orders'}
                {activeTab === 'menu' && 'Menu Inventory'}
              </h2>
              <p className="text-[9px] md:text-[10px] text-slate-500 uppercase tracking-widest font-bold">Lumière Bistro System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 md:gap-6">
            <div className="hidden sm:block text-right pr-4 md:pr-6 border-r border-slate-200">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Shift Time</p>
              <p className="text-sm font-mono font-bold">{new Date().toLocaleTimeString()}</p>
            </div>
            {activeTab !== 'pos' && (
              <button 
                onClick={() => setActiveTab('pos')}
                className="btn-primary"
              >
                <span className="hidden sm:inline">+ New Order</span>
                <span className="sm:hidden"><Plus size={18} /></span>
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-x-hidden min-h-0 bg-slate-50/50">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'pos' && <POS />}
              {activeTab === 'orders' && <OrdersList />}
              {activeTab === 'menu' && <MenuManager />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

