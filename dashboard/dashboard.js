// DEMO ONLY: role and data will come from the backend, which must enforce permissions.
const owner = new URLSearchParams(location.search).get('role') === 'owner';
const me = owner ? 'Owner' : 'Sales attendant';
const $ = id => document.getElementById(id);
// Name used to save the demo data in this browser
const KEY = 'invmansys-demo';
const today = () => new Date().toDateString();
const item = (name, unit, price, cost, qty, reorder) => ({ name, unit, price, cost, qty, reorder });

// Sample data, replaced by any data already saved in the browser
let db = {
  items: [item('Cement 50kg', 'bags', 110, 95, 8, 20), item('Iron rod 12mm', 'lengths', 85, 72, 15, 40),
          item('Roofing nails', 'boxes', 45, 34, 3, 10), item('PVC pipe', 'lengths', 60, 46, 50, 15)],
  sales: [], deliveries: [], adjustments: []
};
try { db = JSON.parse(localStorage.getItem(KEY)) || db; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };

// Items in the current sale, and the last receipt
let cart = [], receipt = null;
// Makes typed text safe to show on the page
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ghs = n => 'GHS ' + n.toLocaleString('en-GH', { maximumFractionDigits: 2 });
const table = (head, rows) => rows.length
  ? `<div class="scroll"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.join('')}</table></div>`
  : '<p>Nothing here yet.</p>';
const row = (cells, cls = '') => `<tr class="${cls}">${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
const card = (title, body) => `<article><h2>${title}</h2>${body}</article>`;
const picker = () => `<label>Item<select name="item">${db.items.map((p, i) =>
  `<option value="${i}">${p.name} (${p.qty} ${p.unit})</option>`).join('')}</select></label>`;
const field = (label, name, attrs) => `<label>${label}<input name="${name}" ${attrs}></label>`;
const qtyField = field('Quantity', 'qty', 'type="number" min="0.01" step="any" required');
const btn = (text, act, i, cls = '') => `<button type="button" class="btn ${cls}" data-act="${act}" data-i="${i}">${text}</button>`;
const total = lines => lines.reduce((t, l) => t + l.qty * l.price, 0);

// Each function below builds the content of one page
const pages = {
  dashboard() {
    const mine = db.sales.filter(s => s.date === today() && (owner || s.by === me));
    const low = db.items.filter(p => p.qty <= p.reorder);
    const waiting = db.adjustments.filter(a => a.status === 'Pending');
    const arriving = db.deliveries.filter(d => d.status === 'Pending');
    const stats = owner
      ? [['Sales today', ghs(total(mine.flatMap(s => s.lines)))], ['Stock value', ghs(db.items.reduce((t, p) => t + p.qty * p.cost, 0))], ['Low stock items', low.length], ['Pending approvals', waiting.length + arriving.length]]
      : [['My sales today', ghs(total(mine.flatMap(s => s.lines)))], ['Receipts issued', mine.length], ['Low stock items', low.length]];
    $('stats').innerHTML = stats.map(([l, v]) => `<div><p>${l}</p><strong>${v}</strong></div>`).join('');
    return card('Low stock', table(['Item', 'Left', 'Reorder at'], low.map(p => row([p.name, `${p.qty} ${p.unit}`, p.reorder]))))
      + card('Pending deliveries', table(['Item', 'Qty', 'Supplier'], arriving.map(d => row([db.items[d.item].name, d.qty, esc(d.supplier)]))))
      + card('Pending adjustments', table(['Item', 'Change', 'Reason'], waiting.map(a => row([db.items[a.item].name, a.qty, esc(a.reason)]))));
  },
  sales() {
    const lines = cart.map((l, i) => row([db.items[l.item].name, l.qty, ghs(l.price), ghs(l.qty * l.price), btn('Remove', 'remove', i, 'alt')]));
    return card('New sale', `<form data-form="add">${picker()}${qtyField}<button class="btn">Add to sale</button></form>`)
      + card('Items in this sale', table(['Item', 'Qty', 'Price', 'Amount', ''], lines) + (cart.length
        ? `<p><strong>Total: ${ghs(total(cart))}</strong></p><form data-form="pay"><label>Payment<select name="method">${['Cash', 'MTN MoMo', 'Telecel Cash', 'AirtelTigo Money', 'Bank transfer'].map(m => `<option>${m}</option>`).join('')}</select></label><button class="btn">Complete sale</button></form>` : ''))
      + (receipt ? card('Receipt', table(['Item', 'Qty', 'Amount'], receipt.lines.map(l => row([db.items[l.item].name, l.qty, ghs(l.qty * l.price)])))
        + `<p><strong>${ghs(total(receipt.lines))}</strong> paid by ${receipt.method}, ${receipt.date}</p>`) : '');
  },
  stock() {
    const head = ['Item', 'In stock', 'Selling price', ...(owner ? ['Cost price'] : [])];
    return card('Stock', `<input id="search" placeholder="Search items" aria-label="Search items">`
      + table(head, db.items.map(p => row([p.name, `${p.qty} ${p.unit}`, ghs(p.price), ...(owner ? [ghs(p.cost)] : [])], p.qty <= p.reorder ? 'low' : ''))));
  },
  stockin() {
    const rows = db.deliveries.map((d, i) => row([d.date, db.items[d.item].name, d.qty, esc(d.supplier),
      owner && d.status === 'Pending' ? btn('Approve', 'accept', i) + ' ' + btn('Reject', 'decline', i, 'alt') : d.status || 'Approved',
      ...(owner ? [d.cost ? ghs(d.cost) : `<input id="cost${i}" type="number" min="0.01" step="any" aria-label="Cost per unit"> ${btn('Save cost', 'cost', i)}`] : [])]));
    return card('Record a delivery', `<form data-form="deliver">${picker()}${qtyField}${field('Supplier', 'supplier', 'required')}<button class="btn">${owner ? 'Add to stock' : 'Send for approval'}</button></form>`)
      + card('Deliveries', table(['Date', 'Item', 'Qty', 'Supplier', 'Status', ...(owner ? ['Cost per unit'] : [])], rows));
  },
  adjust() {
    const rows = db.adjustments.map((a, i) => row([db.items[a.item].name, a.qty, esc(a.reason), a.by,
      owner && a.status === 'Pending' ? btn('Approve', 'approve', i) + ' ' + btn('Reject', 'reject', i, 'alt') : a.status]));
    return card('Request an adjustment', `<form data-form="adjust">${picker()}${field('Change (use - to remove)', 'qty', 'type="number" step="any" required')}${field('Reason', 'reason', 'required')}<button class="btn">Send for approval</button></form>`)
      + card('Adjustments', table(['Item', 'Change', 'Reason', 'By', 'Status'], rows));
  }
};
const names = { dashboard: 'Dashboard', sales: 'Sales', stock: 'Stock', stockin: 'Stock in', adjust: 'Adjustments' };

// Draws the menu, heading and selected page (reads today's date each time)
function render(message = '') {
  const page = pages[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard';
  $('who').textContent = me;
  $('title').textContent = page === 'dashboard' ? (owner ? 'Shop overview' : new Date().toLocaleDateString('en-GB', { weekday: 'long' })) : '';
  $('title').hidden = page !== 'dashboard';
  $('nav').innerHTML = Object.entries(names).map(([k, n]) => `<button data-page="${k}" class="${k === page ? 'on' : ''}">${n}</button>`).join('')
    + (owner ? ['Products', 'Reports', 'Users'].map(n => `<button disabled title="Coming next">${n}</button>`).join('') : '');
  $('stats').innerHTML = '';
  $('panels').className = page === 'dashboard' ? 'panels' : '';
  $('panels').innerHTML = pages[page]();
  $('msg').textContent = message;
}

// Clicking a menu item opens that page
$('nav').addEventListener('click', e => { if (e.target.dataset.page) location.hash = e.target.dataset.page; });
addEventListener('hashchange', () => { receipt = null; render(); });

// Forms: add to sale, complete sale, record delivery, request adjustment
$('panels').addEventListener('submit', e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const type = e.target.dataset.form, i = +data.item, qty = +data.qty;
  let message = '';
  if (type === 'add') {
    const inCart = cart.filter(l => l.item === i).reduce((t, l) => t + l.qty, 0);
    if (qty + inCart > db.items[i].qty) return render('Not enough stock for that quantity.');
    cart.push({ item: i, qty, price: db.items[i].price }); receipt = null;
  } else if (type === 'pay') {
    if (cart.some(l => cart.filter(c => c.item === l.item).reduce((t, c) => t + c.qty, 0) > db.items[l.item].qty)) return render('Stock has changed. Remove the item and add it again.');
    receipt = { lines: cart, method: data.method, date: today(), by: me };
    cart.forEach(l => db.items[l.item].qty -= l.qty);
    db.sales.push(receipt); cart = []; message = 'Sale recorded.';
  } else if (type === 'deliver') {
    // Attendant deliveries wait for approval before counting as stock
    if (owner) db.items[i].qty += qty;
    db.deliveries.push({ item: i, qty, supplier: data.supplier, date: today(), by: me, status: owner ? 'Approved' : 'Pending' });
    message = owner ? 'Stock added.' : 'Sent to the owner for approval.';
  } else {
    if (!qty) return render('Enter a change other than zero.');
    db.adjustments.push({ item: i, qty, reason: data.reason, by: me, status: 'Pending' }); message = 'Sent to the owner for approval.';
  }
  save(); render(message);
});

// Buttons: remove item, save cost, approve or reject
$('panels').addEventListener('click', e => {
  const { act, i } = e.target.dataset;
  if (!act) return;
  if (act === 'remove') cart.splice(i, 1);
  if (act === 'cost' && owner) {
    const cost = +$('cost' + i).value;
    if (!(cost > 0)) return render('Enter the cost per unit.');
    db.deliveries[i].cost = cost;
    if (db.deliveries[i].status !== 'Pending' && db.deliveries[i].status !== 'Rejected') db.items[db.deliveries[i].item].cost = cost;
  }
  if ((act === 'accept' || act === 'decline') && owner) {
    const d = db.deliveries[i];
    if (d.status !== 'Pending') return;
    d.status = act === 'accept' ? 'Approved' : 'Rejected';
    if (act === 'accept') {
      db.items[d.item].qty += d.qty;
      if (d.cost) db.items[d.item].cost = d.cost;
    }
  }
  if ((act === 'approve' || act === 'reject') && owner) {
    const a = db.adjustments[i];
    if (act === 'approve') {
      if (db.items[a.item].qty + a.qty < 0) return render('That would make stock negative.');
      db.items[a.item].qty += a.qty;
    }
    a.status = act === 'approve' ? 'Approved' : 'Rejected';
  }
  save(); render();
});

// Search box on the Stock page
$('panels').addEventListener('input', e => {
  if (e.target.id !== 'search') return;
  const q = e.target.value.toLowerCase();
  [...$('panels').querySelectorAll('tr')].slice(1).forEach(r => r.hidden = !r.cells[0].textContent.toLowerCase().includes(q));
});
render();
