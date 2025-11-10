const STORAGE_KEY = 'juiceShopProducts.v1';
const CATEGORY_ORDER = ['Juices', 'Ice Creams', 'Waffles', 'Kulfi', 'Tea', 'Coffee'];

const seedProducts = [
	{
		id: 'juice-001',
		name: 'Mango Magic',
		category: 'Juices',
		price: 160,
		image: 'https://images.unsplash.com/photo-1527169402691-feff5539e52c?auto=format&fit=crop&w=500&q=80'
	},
	{
		id: 'juice-002',
		name: 'Berry Blast',
		category: 'Juices',
		price: 150,
		image: 'https://images.unsplash.com/photo-1488903809927-48c9b4e4370e?auto=format&fit=crop&w=500&q=80'
	},
	{
		id: 'ice-cream-001',
		name: 'Chocolate Fudge Sundae',
		category: 'Ice Creams',
		price: 190,
		image: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=500&q=80'
	},
	{
		id: 'waffle-001',
		name: 'Caramel Crunch Waffle',
		category: 'Waffles',
		price: 210,
		image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=500&q=80'
	},
	{
		id: 'kulfi-001',
		name: 'Royal Pistachio Kulfi',
		category: 'Kulfi',
		price: 130,
		image: 'https://images.unsplash.com/photo-1514516430032-7f40ed986182?auto=format&fit=crop&w=500&q=80'
	},
	{
		id: 'tea-001',
		name: 'Masala Chai',
		category: 'Tea',
		price: 80,
		image: 'https://images.unsplash.com/photo-1502462041640-c41c9b1d85d1?auto=format&fit=crop&w=500&q=80'
	},
	{
		id: 'coffee-001',
		name: 'Cold Brew Coffee',
		category: 'Coffee',
		price: 140,
		image: 'https://images.unsplash.com/photo-1481391032119-d89fee407e44?auto=format&fit=crop&w=500&q=80'
	}
];

const placeholderImages = {
	Juices: 'https://images.unsplash.com/photo-1523475472560-d2df97ec485c?auto=format&fit=crop&w=500&q=80',
	'Ice Creams': 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=500&q=80',
	Waffles: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=500&q=80',
	Kulfi: 'https://images.unsplash.com/photo-1660816405454-81f32aef41f9?auto=format&fit=crop&w=500&q=80',
	Tea: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=500&q=80',
	Coffee: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=500&q=80'
};

const UPI_DETAILS = {
	id: '8220193883@ybl',
	name: 'Sathish Yadhav',
	note: 'Fresh Sip Juice Bar'
};

const formatINR = new Intl.NumberFormat('en-IN', {
	style: 'currency',
	currency: 'INR'
});

let products = [];
const cart = new Map();

let currentModal = null;
let lastFocusedTrigger = null;
let focusTrapListener = null;

const FOCUSABLE_SELECTORS = [
	'a[href]',
	'area[href]',
	'button:not([disabled])',
	'input:not([disabled])',
	'select:not([disabled])',
	'textarea:not([disabled])',
	'[tabindex]:not([tabindex="-1"])'
].join(',');

const menuGrid = document.getElementById('menuGrid');
const adminList = document.getElementById('adminList');
const categoryFilter = document.getElementById('categoryFilter');
const cartItems = document.getElementById('cartItems');
const subtotalValue = document.getElementById('subtotalValue');
const totalValue = document.getElementById('totalValue');
const payNowBtn = document.getElementById('payNowBtn');
const clearCartBtn = document.getElementById('clearCartBtn');
const taxInput = document.getElementById('taxInput');
const addItemBtn = document.getElementById('addItemBtn');
const viewInvoiceBtn = document.getElementById('viewInvoiceBtn');

const productModal = document.getElementById('productModal');
const payModal = document.getElementById('payModal');
const invoiceModal = document.getElementById('invoiceModal');
const modalBackdrop = document.getElementById('modalBackdrop');

const productForm = document.getElementById('productForm');
const productModalTitle = document.getElementById('productModalTitle');
const productIdInput = document.getElementById('productId');
const productNameInput = document.getElementById('productName');
const productCategoryInput = document.getElementById('productCategory');
const productPriceInput = document.getElementById('productPrice');
const productImageInput = document.getElementById('productImage');
const productError = document.getElementById('productError');

const payTotal = document.getElementById('payTotal');
const markPaidBtn = document.getElementById('markPaidBtn');
const qrImage = document.getElementById('qrImage');

const invoiceForm = document.getElementById('invoiceForm');
const invoiceNameInput = document.getElementById('invoiceNameInput');
const invoiceError = document.getElementById('invoiceError');
const printInvoiceBtn = document.getElementById('printInvoiceBtn');
const invoiceFrame = document.getElementById('invoiceFrame');
const invoicePreview = document.getElementById('invoicePreview');
const invoiceCustomer = document.getElementById('invoiceCustomer');
const invoiceDate = document.getElementById('invoiceDate');
const invoiceOrderId = document.getElementById('invoiceOrderId');
const invoiceItems = document.getElementById('invoiceItems');
const invoiceSubtotal = document.getElementById('invoiceSubtotal');
const invoiceTax = document.getElementById('invoiceTax');
const invoiceTotal = document.getElementById('invoiceTotal');
const invoiceQrImage = document.getElementById('invoiceQrImage');
const invoiceUpiName = document.getElementById('invoiceUpiName');
const invoiceUpiId = document.getElementById('invoiceUpiId');

function loadProducts() {
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (!stored) {
			saveProducts(seedProducts);
			return [...seedProducts];
		}
		const parsed = JSON.parse(stored);
		return Array.isArray(parsed) ? parsed : [...seedProducts];
	} catch {
		return [...seedProducts];
	}
}

function saveProducts(list) {
	products = [...list];
	localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function generateId(prefix = 'prod') {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID();
	}
	return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function getProductById(id) {
	return products.find((p) => p.id === id);
}

function getCategories() {
	const set = new Set(products.map((p) => p.category));
	return CATEGORY_ORDER.filter((cat) => set.has(cat)).concat(
		[...set].filter((c) => !CATEGORY_ORDER.includes(c)).sort()
	);
}

function renderCategoryOptions() {
	const selected = categoryFilter.value || 'all';
	const categories = getCategories();
	categoryFilter.innerHTML = `<option value="all">All</option>${categories
		.map((cat) => `<option value="${cat}">${cat}</option>`)
		.join('')}`;
	if ([selected, 'all'].includes(selected)) {
		categoryFilter.value = selected;
	}
}

function renderMenu() {
	const selectedCategory = categoryFilter.value;
	const filtered =
		selectedCategory && selectedCategory !== 'all'
			? products.filter((p) => p.category === selectedCategory)
			: products;

	if (!filtered.length) {
		menuGrid.innerHTML = `<div class="cart-empty" role="status">No menu items. Add some from the manager below.</div>`;
		return;
	}

	menuGrid.innerHTML = filtered
		.map((p) => {
			const image = p.image || placeholderImages[p.category] || placeholderImages.Juices;
			return `
				<article class="card" data-id="${p.id}" role="listitem">
					<div class="thumb">
						<img src="${image}" alt="${p.name}">
					</div>
					<div class="info">
						<span class="category">${p.category}</span>
						<span class="name">${p.name}</span>
						<span class="price">${formatINR.format(p.price)}</span>
					</div>
					<div class="actions">
						<button class="btn accent js-add" data-id="${p.id}" aria-label="Add ${p.name} to cart">Add to cart</button>
						<button class="btn secondary js-edit" data-id="${p.id}" aria-label="Edit ${p.name}">Edit</button>
					</div>
				</article>
			`;
		})
		.join('');
}

function renderAdminList() {
	if (!products.length) {
		adminList.innerHTML = `<div class="cart-empty" role="status">No items yet. Click “Add Menu Item”.</div>`;
		return;
	}

	const sorted = [...products].sort((a, b) => {
		const catDiff = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
		if (catDiff !== 0) return catDiff;
		return a.name.localeCompare(b.name);
	});

	adminList.innerHTML = sorted
		.map(
			(item) => `
			<div class="admin-item" data-id="${item.id}" role="listitem">
				<div>
					<strong>${item.name}</strong>
					<div class="admin-meta">
						<span>${item.category}</span>
						<span>${formatINR.format(item.price)}</span>
					</div>
				</div>
				<div class="admin-actions">
					<button class="btn secondary js-admin-edit" data-id="${item.id}">Edit</button>
					<button class="btn danger js-admin-delete" data-id="${item.id}">Delete</button>
				</div>
			</div>
		`
		)
		.join('');
}

function computeTotals(taxPercent = 0) {
	let subtotal = 0;
	for (const [id, entry] of cart.entries()) {
		const product = getProductById(id);
		if (!product) {
			cart.delete(id);
			continue;
		}
		subtotal += product.price * entry.quantity;
	}
	const taxAmount = subtotal * (Math.max(taxPercent, 0) / 100);
	const total = subtotal + taxAmount;
	return { subtotal, taxAmount, total };
}

function updateTotalsDisplay() {
	const taxPercent = Number.parseFloat(taxInput.value) || 0;
	const { subtotal, taxAmount, total } = computeTotals(taxPercent);
	subtotalValue.textContent = formatINR.format(subtotal);
	totalValue.textContent = formatINR.format(total);
	return { subtotal, taxAmount, total };
}

function renderCart() {
	if (!cart.size) {
		cartItems.innerHTML = `<div class="cart-empty" role="status">Your cart is empty</div>`;
		updateTotalsDisplay();
		updateActionButtons();
		return;
	}

	const items = [];
	for (const [id, entry] of cart.entries()) {
		const product = getProductById(id);
		if (!product) continue;
		const line = product.price * entry.quantity;
		const image = product.image || placeholderImages[product.category] || placeholderImages.Juices;
		items.push(`
			<div class="cart-item" role="listitem" data-id="${product.id}">
				<div class="thumb"><img src="${image}" alt=""></div>
				<div>
					<div class="title">${product.name}</div>
					<div class="unit">${formatINR.format(product.price)} each</div>
				</div>
				<div class="line-total">${formatINR.format(line)}</div>
				<div class="cart-actions">
					<div class="qty" role="group" aria-label="Quantity controls for ${product.name}">
						<button data-action="decr" aria-label="Decrease ${product.name} quantity">−</button>
						<span class="num" aria-live="polite">${entry.quantity}</span>
						<button data-action="incr" aria-label="Increase ${product.name} quantity">+</button>
					</div>
					<button class="btn outline" data-action="remove">Remove</button>
				</div>
			</div>
		`);
	}
	cartItems.innerHTML = items.join('');
	updateTotalsDisplay();
	updateActionButtons();
}

function addToCart(productId) {
	const product = getProductById(productId);
	if (!product) return;
	const existing = cart.get(productId);
	if (existing) {
		existing.quantity += 1;
	} else {
		cart.set(productId, { quantity: 1 });
	}
	renderCart();
}

function changeQuantity(productId, delta) {
	const entry = cart.get(productId);
	if (!entry) return;
	entry.quantity += delta;
	if (entry.quantity <= 0) {
		cart.delete(productId);
	}
	renderCart();
}

function removeFromCart(productId) {
	cart.delete(productId);
	renderCart();
}

function clearCart() {
	cart.clear();
	renderCart();
}

function updateActionButtons() {
	const hasItems = cart.size > 0;
	payNowBtn.disabled = !hasItems;
	clearCartBtn.disabled = !hasItems;
	viewInvoiceBtn.disabled = !hasItems;
	printInvoiceBtn.disabled = true;
}

function openModal(modal, focusSelector) {
	if (!modal) return;
	if (currentModal) closeModal();
	currentModal = modal;
	lastFocusedTrigger = document.activeElement;
	modal.classList.remove('hidden');
	modal.setAttribute('aria-hidden', 'false');
	modalBackdrop.classList.remove('hidden');
	modalBackdrop.setAttribute('aria-hidden', 'false');

	const focusable = Array.from(modal.querySelectorAll(FOCUSABLE_SELECTORS));
	if (focusable.length && !focusSelector) {
		focusSelector = focusable[0];
	}
	if (focusSelector) {
		const el = typeof focusSelector === 'string' ? modal.querySelector(focusSelector) : focusSelector;
		if (el && typeof el.focus === 'function') {
			el.focus();
		}
	}

	focusTrapListener = (event) => {
		if (event.key !== 'Tab') return;
		const elements = Array.from(modal.querySelectorAll(FOCUSABLE_SELECTORS)).filter(
			(el) => getComputedStyle(el).visibility !== 'hidden' && !el.hasAttribute('disabled')
		);
		if (!elements.length) return;
		const first = elements[0];
		const last = elements[elements.length - 1];
		if (event.shiftKey) {
			if (document.activeElement === first) {
				last.focus();
				event.preventDefault();
			}
		} else {
			if (document.activeElement === last) {
				first.focus();
				event.preventDefault();
			}
		}
	};
	modal.addEventListener('keydown', focusTrapListener);
}

function closeModal() {
	if (!currentModal) return;
	currentModal.setAttribute('aria-hidden', 'true');
	if (focusTrapListener) {
		currentModal.removeEventListener('keydown', focusTrapListener);
		focusTrapListener = null;
	}
	currentModal.classList.add('hidden');
	modalBackdrop.classList.add('hidden');
	modalBackdrop.setAttribute('aria-hidden', 'true');
	if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
		lastFocusedTrigger.focus();
	}
	currentModal = null;
}

function buildUpiUrl(amount) {
	const params = new URLSearchParams({
		pa: UPI_DETAILS.id,
		pn: UPI_DETAILS.name,
		cu: 'INR'
	});
	if (amount > 0) {
		params.set('am', amount.toFixed(2));
	}
	if (UPI_DETAILS.note) {
		params.set('tn', UPI_DETAILS.note);
	}
	return `upi://pay?${params.toString()}`;
}

function buildQrUrl(data, size = 220) {
	return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}

function resetProductForm() {
	productForm.reset();
	productIdInput.value = '';
	productError.textContent = '';
	productModalTitle.textContent = 'Add Menu Item';
}

function handleProductSubmit(event) {
	event.preventDefault();
	const id = productIdInput.value;
	const name = productNameInput.value.trim();
	const category = productCategoryInput.value;
	const price = Number.parseFloat(productPriceInput.value);
	const image = productImageInput.value.trim();

	if (!name || !category || Number.isNaN(price) || price <= 0) {
		productError.textContent = 'Please provide name, category, and a price greater than zero.';
		return;
	}

	const normalized = {
		id: id || generateId('prod'),
		name,
		category,
		price,
		image: image || placeholderImages[category] || ''
	};

	if (id) {
		const index = products.findIndex((p) => p.id === id);
		if (index !== -1) {
			products[index] = normalized;
		}
	} else {
		products.push(normalized);
	}

	saveProducts(products);
	renderCategoryOptions();
	renderMenu();
	renderAdminList();
	renderCart();
	closeModal();
}

function populateProductForm(product) {
	productModalTitle.textContent = 'Edit Menu Item';
	productIdInput.value = product.id;
	productNameInput.value = product.name;
	productCategoryInput.value = product.category;
	productPriceInput.value = product.price;
	productImageInput.value = product.image || '';
	productError.textContent = '';
}

function handleAdminClick(event) {
	const target = event.target;
	if (!(target instanceof Element)) return;
	const id = target.getAttribute('data-id');
	if (!id) return;
	if (target.classList.contains('js-admin-edit')) {
		const product = getProductById(id);
		if (!product) return;
		populateProductForm(product);
		openModal(productModal, '#productName');
	} else if (target.classList.contains('js-admin-delete')) {
		const product = getProductById(id);
		if (!product) return;
		if (confirm(`Delete ${product.name}?`)) {
			products = products.filter((p) => p.id !== id);
			saveProducts(products);
			cart.delete(id);
			renderCategoryOptions();
			renderMenu();
			renderAdminList();
			renderCart();
		}
	}
}

function handleMenuClick(event) {
	const target = event.target;
	if (!(target instanceof Element)) return;
	const id = target.getAttribute('data-id');
	if (target.classList.contains('js-add') && id) {
		addToCart(id);
	} else if (target.classList.contains('js-edit') && id) {
		const product = getProductById(id);
		if (!product) return;
		populateProductForm(product);
		openModal(productModal, '#productName');
	}
}

function handleCartClick(event) {
	const target = event.target;
	if (!(target instanceof Element)) return;
	const item = target.closest('.cart-item');
	if (!item) return;
	const id = item.getAttribute('data-id');
	if (!id) return;
	const action = target.getAttribute('data-action');
	if (action === 'incr') {
		changeQuantity(id, 1);
	} else if (action === 'decr') {
		changeQuantity(id, -1);
	} else if (action === 'remove') {
		removeFromCart(id);
	}
}

function clampTaxInput() {
	let value = Number.parseFloat(taxInput.value);
	if (Number.isNaN(value)) {
		value = 0;
	}
	value = Math.max(0, Math.min(50, value));
	taxInput.value = value.toString();
	updateTotalsDisplay();
}

function handlePayNow() {
	const { total } = updateTotalsDisplay();
	const upiUrl = buildUpiUrl(total);
	payTotal.textContent = formatINR.format(total);
	if (qrImage) {
		qrImage.src = buildQrUrl(upiUrl);
		qrImage.alt = `UPI QR code for ${UPI_DETAILS.id}`;
		qrImage.dataset.upiUrl = upiUrl;
	}
	openModal(payModal);
}

function handlePaymentReceived() {
	alert('Payment received. Thank you!');
	clearCart();
	closeModal();
}

function generateInvoiceHTML({ customer, items, subtotal, taxAmount, total, orderId, date, upiUrl, upi }) {
	const rows = items
		.map(
			(item) => `
				<tr>
					<td>${item.name}</td>
					<td>${item.quantity}</td>
					<td>${formatINR.format(item.price)}</td>
					<td>${formatINR.format(item.lineTotal)}</td>
				</tr>
			`
		)
		.join('');

	return `
	<!doctype html>
	<html lang="en">
	<head>
		<meta charset="utf-8">
		<title>Invoice - Fresh Sip Juice Bar</title>
		<style>
			body { font-family: "Segoe UI", Arial, sans-serif; margin: 0; padding: 32px; color: #0f172a; }
			h1 { margin: 0 0 8px; }
			h2 { margin: 24px 0 12px; }
			.meta { display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 20px; font-size: 14px; }
			.meta div { min-width: 180px; }
			table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
			th, td { padding: 12px; border: 1px solid #cbd5f5; text-align: left; }
			th { background: #f1f5f9; text-transform: uppercase; letter-spacing: 0.4px; font-size: 13px; }
			tfoot td { font-weight: 700; }
			.qr-block { display: flex; gap: 16px; align-items: center; margin: 24px 0; }
			.qr-block img { width: 160px; height: 160px; border: 1px dashed #cbd5f5; padding: 8px; background: #fff; }
			.qr-details { display: grid; gap: 4px; font-weight: 600; }
			.qr-details span:first-child { font-size: 12px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; }
			.qr-link { font-size: 13px; color: #0ea5e9; text-decoration: none; }
			.qr-link:hover { text-decoration: underline; }
			.note { text-align: center; margin-top: 32px; color: #64748b; }
		</style>
	</head>
	<body>
		<header>
			<h1>Fresh Sip Juice Bar</h1>
			<p>Order Invoice</p>
			<div class="meta">
				<div><strong>Customer:</strong> ${customer}</div>
				<div><strong>Date:</strong> ${date}</div>
				<div><strong>Order #:</strong> ${orderId}</div>
			</div>
		</header>
		<main>
			<section class="qr-block">
				<img src="${buildQrUrl(upiUrl, 200)}" alt="UPI QR code for ${upi.id}">
				<div class="qr-details">
					<span>Scan to Pay</span>
					<span>${upi.name}</span>
					<span>${upi.id}</span>
					<a class="qr-link" href="${upiUrl}" target="_blank" rel="noopener">Pay via UPI link</a>
				</div>
			</section>
			<table>
				<thead>
					<tr>
						<th>Item</th>
						<th>Qty</th>
						<th>Price</th>
						<th>Total</th>
					</tr>
				</thead>
				<tbody>
					${rows}
				</tbody>
				<tfoot>
					<tr>
						<td colspan="3">Subtotal</td>
						<td>${formatINR.format(subtotal)}</td>
					</tr>
					<tr>
						<td colspan="3">Tax</td>
						<td>${formatINR.format(taxAmount)}</td>
					</tr>
					<tr>
						<td colspan="3">Grand Total</td>
						<td>${formatINR.format(total)}</td>
					</tr>
				</tfoot>
			</table>
		</main>
		<footer class="note">
			Thank you for visiting Fresh Sip Juice Bar!
		</footer>
	</body>
	</html>
	`;
}

function buildInvoiceData(customerName) {
	const taxPercent = Number.parseFloat(taxInput.value) || 0;
	const { subtotal, taxAmount, total } = computeTotals(taxPercent);
	const items = [];

	for (const [id, entry] of cart.entries()) {
		const product = getProductById(id);
		if (!product) continue;
		items.push({
			name: product.name,
			quantity: entry.quantity,
			price: product.price,
			lineTotal: product.price * entry.quantity
		});
	}

	return {
		customer: customerName,
		items,
		subtotal,
		taxAmount,
		total,
		orderId: `FS-${Date.now().toString().slice(-6)}`,
		date: new Date().toLocaleString(),
		upiUrl: buildUpiUrl(total),
		upi: {
			id: UPI_DETAILS.id,
			name: UPI_DETAILS.name
		}
	};
}

function renderInvoicePreview(data) {
	invoiceCustomer.textContent = data.customer;
	invoiceDate.textContent = data.date;
	invoiceOrderId.textContent = data.orderId;
	invoiceItems.innerHTML = data.items
		.map(
			(item) => `
				<tr>
					<td>${item.name}</td>
					<td>${item.quantity}</td>
					<td>${formatINR.format(item.price)}</td>
					<td>${formatINR.format(item.lineTotal)}</td>
				</tr>
			`
		)
		.join('');
	invoiceSubtotal.textContent = formatINR.format(data.subtotal);
	invoiceTax.textContent = formatINR.format(data.taxAmount);
	invoiceTotal.textContent = formatINR.format(data.total);
	if (invoiceQrImage) {
		invoiceQrImage.src = buildQrUrl(data.upiUrl, 200);
		invoiceQrImage.alt = `UPI QR code for ${data.upi.id}`;
	}
	if (invoiceUpiName) {
		invoiceUpiName.textContent = data.upi.name;
	}
	if (invoiceUpiId) {
		invoiceUpiId.textContent = data.upi.id;
	}
	const html = generateInvoiceHTML(data);
	const frameDoc = invoiceFrame.contentWindow.document;
	frameDoc.open();
	frameDoc.write(html);
	frameDoc.close();
	printInvoiceBtn.disabled = false;
}

function handleInvoiceSubmit(event) {
	event.preventDefault();
	if (!cart.size) {
		invoiceError.textContent = 'Cart is empty. Add items first.';
		return;
	}
	const customer = invoiceNameInput.value.trim();
	if (!customer) {
		invoiceError.textContent = 'Customer name is required.';
		return;
	}
	invoiceError.textContent = '';
	const data = buildInvoiceData(customer);
	renderInvoicePreview(data);
}

function handlePrintInvoice() {
	if (invoiceFrame.contentWindow) {
		invoiceFrame.contentWindow.focus();
		invoiceFrame.contentWindow.print();
	}
}

function initModals() {
	document.querySelectorAll('[data-close-modal]').forEach((btn) => {
		btn.addEventListener('click', closeModal);
	});
	modalBackdrop.addEventListener('click', closeModal);
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			closeModal();
		}
	});
}

function initEventListeners() {
	addItemBtn.addEventListener('click', () => {
		resetProductForm();
		openModal(productModal, '#productName');
	});

	viewInvoiceBtn.addEventListener('click', () => {
		if (viewInvoiceBtn.disabled) return;
		invoiceError.textContent = '';
		invoiceForm.reset();
		printInvoiceBtn.disabled = true;
		openModal(invoiceModal, '#invoiceNameInput');
	});

	categoryFilter.addEventListener('change', renderMenu);
	productForm.addEventListener('submit', handleProductSubmit);
	adminList.addEventListener('click', handleAdminClick);
	menuGrid.addEventListener('click', handleMenuClick);
	cartItems.addEventListener('click', handleCartClick);
	taxInput.addEventListener('change', clampTaxInput);
	taxInput.addEventListener('input', clampTaxInput);

	payNowBtn.addEventListener('click', handlePayNow);
	markPaidBtn.addEventListener('click', handlePaymentReceived);
	clearCartBtn.addEventListener('click', clearCart);

	invoiceForm.addEventListener('submit', handleInvoiceSubmit);
	printInvoiceBtn.addEventListener('click', handlePrintInvoice);
}

function bootstrap() {
	products = loadProducts();
	renderCategoryOptions();
	renderMenu();
	renderAdminList();
	renderCart();
	initModals();
	initEventListeners();
}

bootstrap();


