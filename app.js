// 1. CẤU HÌNH TỶ GIÁ (Giá gốc nhập bằng VND)
const RATES = {
  VND: { rate: 1, symbol: "₫", label: "1₫ = 1₫" },
  JPY: { rate: 170, symbol: "¥", label: "1¥ ≈ 170₫" },
  USD: { rate: 25500, symbol: "$", label: "1$ ≈ 25.500₫" }
};

// 2. DANH SÁCH SẢN PHẨM (Thêm mẫu mới bằng cách copy 1 khối {...})
const PRODUCTS = [
  {
    id: 1,
    code: "403233",
    name: "Áo Phao Lông Vũ Moncler 403233",
    priceVND: 2450000,
    image: "1798819654260.jpg", // Tên file ảnh đặt cùng thư mục trên GitHub
    colors: ["Đen", "Trắng kem"],
    sizes: ["Size 1", "Size 2", "Size 3", "Size 4", "Size 5", "Size 6"],
    spec: "Size 1: <55kg | Size 2: 55-63kg | Size 3: 63-72kg | Size 4: 72-80kg | Size 5: 80-88kg | Size 6: >88kg",
    link: "https://example.com" // Thay bằng link album/catalog của mẫu này
  },
  {
    id: 2,
    code: "HD-002",
    name: "Áo Khoác Gió Tối Giản Form Rộng",
    priceVND: 890000,
    image: "https://placehold.co",
    colors: ["Đen", "Xám chì"],
    sizes: ["M", "L", "XL"],
    spec: "Form boxy thoải mái, chống gió nhẹ.",
    link: "https://example.com"
  }
];

// 3. TRẠNG THÁI ỨNG DỤNG
let currentCurrency = localStorage.getItem("hd_currency") || "VND";
let cart = JSON.parse(localStorage.getItem("hd_cart") || "[]");
let savedOrders = JSON.parse(localStorage.getItem("hd_orders") || "[]");
let activeProduct = null;
let selectedColor = "";
let selectedSize = "";

// 4. ĐỊNH DẠNG TIỀN TỆ
function formatPrice(vnd) {
  const cfg = RATES[currentCurrency];
  if (currentCurrency === "VND") {
    return vnd.toLocaleString("vi-VN") + "₫";
  }
  const converted = vnd / cfg.rate;
  return currentCurrency === "JPY"
    ? "¥" + Math.round(converted).toLocaleString("en-US")
    : "$" + converted.toFixed(2);
}

function setCurrency(curr) {
  currentCurrency = curr;
  localStorage.setItem("hd_currency", curr);
  ["VND", "JPY", "USD"].forEach((c) => {
    const btn = document.getElementById("btn-" + c);
    btn.className =
      c === curr
        ? "px-2 py-1 font-medium bg-black text-white"
        : "px-2 py-1 font-medium text-neutral-600 hover:bg-neutral-100";
  });
  renderProducts();
  renderCart();
}

// 5. HIỂN THỊ LƯỚI SẢN PHẨM
function renderProducts() {
  const keyword = document.getElementById("search-input").value.trim().toLowerCase();
  const grid = document.getElementById("product-grid");

  const filtered = PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(keyword) ||
      p.code.toLowerCase().includes(keyword)
  );

  if (!filtered.length) {
    grid.innerHTML = `<p class="col-span-full text-center text-sm text-neutral-400 py-12">Không tìm thấy sản phẩm phù hợp.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (p) => `
      <div class="group flex flex-col">
        <div onclick="openProductModal(${p.id})" class="aspect-[4/5] bg-neutral-100 overflow-hidden rounded cursor-pointer mb-2.5">
          <img
            src="${p.image}"
            alt="${p.name}"
            onerror="this.src='https://placehold.co'"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <span class="text-[11px] text-neutral-400">${p.code}</span>
        <h3 onclick="openProductModal(${p.id})" class="text-xs md:text-sm font-medium line-clamp-2 cursor-pointer hover:underline">
          ${p.name}
        </h3>
        <div class="mt-1 flex items-center justify-between">
          <span class="text-xs md:text-sm font-semibold">${formatPrice(p.priceVND)}</span>
          <button onclick="openProductModal(${p.id})" class="text-[11px] border border-neutral-300 px-2 py-1 rounded hover:bg-black hover:text-white transition">
            Chọn
          </button>
        </div>
      </div>
    `
    )
    .join("");
}

function clearSearch() {
  document.getElementById("search-input").value = "";
  renderProducts();
}

// 6. CHỌN MÀU & SIZE
function openProductModal(id) {
  activeProduct = PRODUCTS.find((p) => p.id === id);
  if (!activeProduct) return;

  selectedColor = activeProduct.colors[0] || "";
  selectedSize = activeProduct.sizes[0] || "";

  document.getElementById("modal-code").textContent = "Mã SP: " + activeProduct.code;
  document.getElementById("modal-name").textContent = activeProduct.name;
  document.getElementById("modal-price").textContent = formatPrice(activeProduct.priceVND);
  document.getElementById("modal-spec").textContent = activeProduct.spec || "";
  document.getElementById("modal-link").href = activeProduct.link || "#";

  renderOptions();
  openModal("select-modal");
}

function renderOptions() {
  document.getElementById("modal-colors").innerHTML = activeProduct.colors
    .map(
      (c) => `
      <button onclick="selectedColor='${c}'; renderOptions()"
        class="px-2.5 py-1 text-xs rounded border ${
          c === selectedColor ? "border-black bg-black text-white" : "border-neutral-300 text-neutral-700"
        }">${c}</button>`
    )
    .join("");

  document.getElementById("modal-sizes").innerHTML = activeProduct.sizes
    .map(
      (s) => `
      <button onclick="selectedSize='${s}'; renderOptions()"
        class="px-2.5 py-1 text-xs rounded border ${
          s === selectedSize ? "border-black bg-black text-white" : "border-neutral-300 text-neutral-700"
        }">${s}</button>`
    )
    .join("");
}

function confirmAddToCart() {
  if (!activeProduct) return;
  const key = `${activeProduct.id}-${selectedColor}-${selectedSize}`;
  const existing = cart.find((item) => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key,
      code: activeProduct.code,
      name: activeProduct.name,
      priceVND: activeProduct.priceVND,
      image: activeProduct.image,
      color: selectedColor,
      size: selectedSize,
      qty: 1
    });
  }

  saveCart();
  closeModal("select-modal");
  toggleCart(true);
}

// 7. GIỎ HÀNG & TẠO ĐƠN
function saveCart() {
  localStorage.setItem("hd_cart", JSON.stringify(cart));
  renderCart();
}

function updateQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
}

function renderCart() {
  const countEl = document.getElementById("cart-count");
  const itemsEl = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");

  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalVND = cart.reduce((sum, i) => sum + i.priceVND * i.qty, 0);

  countEl.textContent = totalQty;
  totalEl.textContent = formatPrice(totalVND);

  if (!cart.length) {
    itemsEl.innerHTML = `<p class="text-center text-neutral-400 py-10 text-xs">Giỏ hàng đang trống.</p>`;
    return;
  }

  itemsEl.innerHTML = cart
    .map(
      (item, idx) => `
      <div class="flex gap-3 border-b border-neutral-100 pb-3">
        <img src="${item.image}" class="w-14 h-16 object-cover rounded bg-neutral-100" />
        <div class="flex-1 min-w-0">
          <p class="font-medium text-xs truncate">${item.name}</p>
          <p class="text-[11px] text-neutral-500">${item.color} / ${item.size}</p>
          <p class="text-xs font-semibold mt-1">${formatPrice(item.priceVND * item.qty)}</p>
        </div>
        <div class="flex items-center gap-1.5 text-xs">
          <button onclick="updateQty(${idx}, -1)" class="w-6 h-6 border rounded">-</button>
          <span class="w-4 text-center">${item.qty}</span>
          <button onclick="updateQty(${idx}, 1)" class="w-6 h-6 border rounded">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

function placeOrder() {
  if (!cart.length) return alert("Giỏ hàng đang trống!");
  const note = document.getElementById("customer-note").value.trim() || "Không ghi chú";
  const orderId = "HD" + Date.now().toString().slice(-6);
  const totalVND = cart.reduce((sum, i) => sum + i.priceVND * i.qty, 0);

  const lines = cart.map(
    (i, idx) => `${idx + 1}. [${i.code}] ${i.name} (${i.color} - ${i.size}) x${i.qty}`
  );
  const summary = `ĐƠN HÀNG #${orderId}\nKhách: ${note}\n${lines.join("\n")}\nTổng: ${formatPrice(totalVND)}`;

  savedOrders.unshift({ id: orderId, date: new Date().toLocaleString("vi-VN"), summary });
  localStorage.setItem("hd_orders", JSON.stringify(savedOrders));

  if (navigator.clipboard) navigator.clipboard.writeText(summary);
  alert("Đã tạo đơn #" + orderId + " và sao chép nội dung! Bạn chỉ cần dán gửi cho shop.");

  cart = [];
  saveCart();
  toggleCart(false);
}

// 8. ĐIỀU KHIỂN DRAWER & MODAL
function toggleCart(open) {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (open) {
    backdrop.classList.remove("hidden");
    drawer.classList.remove("translate-x-full");
  } else {
    backdrop.classList.add("hidden");
    drawer.classList.add("translate-x-full");
  }
}

function openModal(id) {
  if (id === "rate-modal") {
    document.getElementById("rate-info").innerHTML = Object.values(RATES)
      .map((r) => `<p>• ${r.label}</p>`)
      .join("");
  }
  if (id === "orders-modal") {
    const listEl = document.getElementById("orders-list");
    listEl.innerHTML = savedOrders.length
      ? savedOrders
          .map(
            (o) => `
          <div class="border border-neutral-200 rounded p-2.5 bg-neutral-50">
            <p class="font-semibold mb-1">#${o.id} — ${o.date}</p>
            <pre class="whitespace-pre-wrap font-sans text-[11px] text-neutral-600">${o.summary}</pre>
          </div>`
          )
          .join("")
      : `<p class="text-neutral-400 text-center py-6">Chưa có đơn hàng nào.</p>`;
  }
  const el = document.getElementById(id);
  el.classList.remove("hidden");
  el.classList.add("flex");
}

function closeModal(id) {
  const el = document.getElementById(id);
  el.classList.add("hidden");
  el.classList.remove("flex");
}

// KHỞI CHẠY
setCurrency(currentCurrency);
