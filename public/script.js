let menuItems = [];
let categories = [];
let orders = [];
let cart = [];
let activeTab = 'dashboard';

// --- UI Utilities ---
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('-translate-x-full');
}

function showTab(tabId) {
    activeTab = tabId;
    const sections = ['dashboard', 'pos', 'orders', 'menu'];
    sections.forEach(s => {
        document.getElementById(`tab-${s}`).classList.toggle('hidden', s !== tabId);
        const btn = document.getElementById(`btn-${s}`);
        
        // Remove all possible active classes and reset to inactive
        btn.classList.remove('active-dashboard', 'active-pos', 'active-orders', 'active-menu', 'nav-active');
        btn.classList.add('nav-inactive');
        
        if (s === tabId) {
            btn.classList.replace('nav-inactive', `active-${s}`);
        }
    });

    const titles = {
        'dashboard': 'Control Center',
        'pos': 'Direct Service Terminal',
        'orders': 'Kitchen Live Tickets',
        'menu': 'Storage & Pricing'
    };
    
    document.getElementById('page-title').innerText = titles[tabId] || tabId;
    
    if (tabId === 'dashboard') loadStats();
    if (tabId === 'pos') loadPOS();
    if (tabId === 'orders') loadOrders();
    if (tabId === 'menu') loadMenuTable();
    
    // Re-initialize icons for any dynamically created content
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function updateClock() {
    document.getElementById('clock').innerText = new Date().toLocaleTimeString();
}
setInterval(updateClock, 1000);

// --- Data Fetching ---
async function fetchData(url) {
    const res = await fetch(url);
    return res.json();
}

async function loadStats() {
    const stats = await fetchData('/api/stats');
    document.getElementById('stat-revenue').innerText = `৳${stats.totalSales.toLocaleString()}`;
    document.getElementById('stat-orders').innerText = stats.orderCount;
    
    const popularList = document.getElementById('popular-items');
    popularList.innerHTML = stats.popularItems.map(item => `
        <div class="flex items-center justify-between border-b border-slate-50 pb-3 last:border-0 last:pb-0">
            <span class="text-slate-700 font-medium">${item.name}</span>
            <span class="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase ring-1 ring-indigo-200/50">${item.count} orders</span>
        </div>
    `).join('');
}

async function loadPOS() {
    menuItems = await fetchData('/api/menu');
    categories = await fetchData('/api/categories');
    
    const catContainer = document.getElementById('categories');
    catContainer.innerHTML = `
        <button onclick="renderMenu(null)" class="px-4 py-2 rounded-md bg-white border border-slate-200 text-sm font-bold hover:bg-slate-50 transition-colors">All</button>
    ` + categories.map(c => `
        <button onclick="renderMenu(${c.id})" class="px-4 py-2 rounded-md bg-white border border-slate-200 text-sm font-bold whitespace-nowrap hover:bg-slate-50 transition-colors">${c.name}</button>
    `).join('');
    
    renderMenu(null);
}

function renderMenu(catId) {
    const grid = document.getElementById('menu-grid');
    const items = catId ? menuItems.filter(i => i.category_id === catId) : menuItems;
    
    grid.innerHTML = items.map(item => `
        <button onclick="addToCart(${item.id})" class="card p-5 text-left group hover:border-indigo-500 hover:ring-2 hover:ring-indigo-500/10 transition-all active:scale-95 bg-white relative">
            <div class="flex justify-between items-start mb-2">
                <h4 class="font-bold text-slate-800 text-sm">${item.name}</h4>
                <p class="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded text-xs ring-1 ring-indigo-100">৳${item.price}</p>
            </div>
            <p class="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-3">${item.description}</p>
            <div class="flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                <span class="text-[9px] font-bold text-indigo-500 uppercase tracking-widest">Select Item</span>
                <i data-lucide="plus-circle" class="w-4 h-4 text-indigo-500"></i>
            </div>
        </button>
    `).join('');
    
    if (window.lucide) window.lucide.createIcons();
}

async function loadOrders() {
    orders = await fetchData('/api/orders');
    const list = document.getElementById('orders-list');
    
    list.innerHTML = orders.map(order => `
        <div class="card p-5 flex flex-wrap gap-6 items-center justify-between">
            <div class="flex gap-6">
                <div><p class="text-[9px] font-bold text-slate-400 uppercase">ID</p><p class="font-mono font-bold text-sm">#${order.id}</p></div>
                <div><p class="text-[9px] font-bold text-slate-400 uppercase">Table</p><p class="font-bold text-sm">${order.table_number}</p></div>
                <div><p class="text-[9px] font-bold text-slate-400 uppercase">Bill</p><p class="font-bold text-sm text-indigo-600">৳${order.total_price}</p></div>
                <div><p class="text-[9px] font-bold text-slate-400 uppercase">State</p><span class="text-[10px] font-bold px-2 py-0.5 rounded border border-indigo-100 bg-indigo-50 text-indigo-600 font-bold uppercase">${order.status}</span></div>
            </div>
            <div class="flex gap-2">
                ${order.status === 'pending' ? `<button onclick="updateStatus(${order.id}, 'preparing')" class="bg-blue-500 text-white px-3 py-1.5 rounded text-[10px] font-bold">Preparing</button>` : ''}
                ${order.status === 'preparing' ? `<button onclick="updateStatus(${order.id}, 'served')" class="bg-purple-500 text-white px-3 py-1.5 rounded text-[10px] font-bold">Served</button>` : ''}
                ${order.status === 'served' ? `<button onclick="updateStatus(${order.id}, 'paid')" class="bg-emerald-500 text-white px-3 py-1.5 rounded text-[10px] font-bold">Paid</button>` : ''}
            </div>
        </div>
    `).join('');
}

async function loadMenuTable() {
    const list = await fetchData('/api/menu');
    const tbody = document.getElementById('menu-table-body');
    tbody.innerHTML = list.map(item => `
        <tr class="hover:bg-slate-50/80 transition-colors group">
            <td class="px-6 py-4 font-bold text-slate-700 text-sm group-hover:text-indigo-600">${item.name}</td>
            <td class="px-6 py-4">
                <span class="text-[10px] uppercase font-bold text-indigo-500 bg-indigo-50 px-2.5 py-1 rounded-md ring-1 ring-indigo-100">${item.category_name}</span>
            </td>
            <td class="px-6 py-4 text-right font-mono font-bold text-slate-900">৳${item.price.toLocaleString()}</td>
        </tr>
    `).join('');
}

// --- Cart Logic ---
function addToCart(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    const existing = cart.find(i => i.id === itemId);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    renderCart();
}

function removeFromCart(itemId) {
    const item = cart.find(i => i.id === itemId);
    if (item.quantity > 1) {
        item.quantity--;
    } else {
        cart = cart.filter(i => i.id !== itemId);
    }
    renderCart();
}

function renderCart() {
    const list = document.getElementById('cart-list');
    if (cart.length === 0) {
        list.innerHTML = `<div class="h-full flex items-center justify-center text-[10px] uppercase font-bold text-slate-300">Cart is empty</div>`;
        document.getElementById('cart-total').innerText = '৳0';
        return;
    }
    
    list.innerHTML = cart.map(item => `
        <div class="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
            <div>
                <p class="font-bold text-xs">${item.name}</p>
                <p class="text-[10px] text-indigo-500">৳${item.price}</p>
            </div>
            <div class="flex items-center gap-2">
                <button onclick="removeFromCart(${item.id})" class="w-6 h-6 border rounded bg-white font-bold">-</button>
                <span class="text-xs font-bold w-4 text-center">${item.quantity}</span>
                <button onclick="addToCart(${item.id})" class="w-6 h-6 border rounded bg-white font-bold">+</button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    document.getElementById('cart-total').innerText = `৳${total.toLocaleString()}`;
}

async function processOrder() {
    if (cart.length === 0) return;
    const table = document.getElementById('order-table').value;
    const items = cart.map(i => ({ menu_item_id: i.id, quantity: i.quantity, price: i.price }));
    
    await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table_number: table, items })
    });
    
    cart = [];
    renderCart();
    alert('Order successfully sent to kitchen via SQL!');
}

async function updateStatus(id, status) {
    await fetch(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    });
    loadOrders();
}

// Initial Load
showTab('dashboard');

// Ensure icons load initially
document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) {
        window.lucide.createIcons();
    }
});
