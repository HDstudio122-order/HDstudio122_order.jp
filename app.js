var CONTACT = "https://line.me";
var RATES = { JPY:25 , VND: 4000, RMB: 1 };

var PRODUCTS = new Array(
  {
    id: "sp1",
    name: "Áo Phao Lông Vũ Viền Khóa 3 Màu (403233)",
    priceRMB: 400,
    colors: new Array("Xanh Navy", "Trắng Kem", "Đen Bóng"),
    sizes: new Array("Size 1", "Size 2", "Size 3", "Size 4", "Size 5", "Size 6"),
    desc: "• Vải bóng Longue Saison, mũ tháo rời.\n• Ngực/Dài: S1(108/64) S2(112/66) S3(116/68) S4(120/70) S5(124/72) S6(128/74)",
    link: "https://wecatalog.cn",
    image: "1798819654260.jpg"image: "1798819654560.jpg"
  },
  {
    id: "sp2",
    name: "moncler lông vũ)",
    priceRMB: 400,
    colors: new Array("Đen", "Trắng"),
    sizes: new Array("S", "M", "L"),
    desc: "• Mô tả chi tiết sản phẩm số 2.",
    link: "https://wecatalog.cn",
    image: "1798819654560.jpg"
  }
);

var curr = "JPY";
var cart = new Array();
var savedOrders = new Array();
try {
  savedOrders = JSON.parse(localStorage.getItem("hd_orders")) || new Array();
} catch (e) {
  savedOrders = new Array();
}
var selColor = "";
var selSize = "";

function makeSvgImg(label) {
  var svg = "<svg xmlns='http://w3.org' width='400' height='500'><rect width='100%' height='100%' fill='#181818'/><text x='50%' y='50%' fill='#ffffff' font-family='sans-serif' font-size='20' text-anchor='middle' dominant-baseline='middle'>" + label + "</text></svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function money(rmb) {
  var v = Math.round(rmb * RATES[curr]);
  if (curr === "JPY") return "¥" + v.toLocaleString("ja-JP");
  if (curr === "VND") return v.toLocaleString("vi-VN") + " ₫";
  return v + " tệ";
}

function setCurr(c) {
  curr = c;
  var keys = new Array("JPY", "VND", "RMB");
  keys.forEach(function(k) {
    var el = document.getElementById("c-" + k);
    if (el) el.className = k === c ? "curr-btn active" : "curr-btn";
  });
  render();
}

function render() {
  var qEl = document.getElementById("q");
  var q = qEl ? qEl.value.toLowerCase() : "";
  var list = PRODUCTS.filter(function(p) {
    return p.name.toLowerCase().indexOf(q) !== -1;
  });
  var grid = document.getElementById("grid");
  if (!grid) return;
  grid.innerHTML = "";
  list.forEach(function(p) {
    var d = document.createElement("div");
    d.className = "card";
    d.onclick = function() { openDetail(p); };

    var img = document.createElement("img");
    img.src = p.image;
    img.alt = p.name;
    img.onerror = function() {
      this.onerror = null;
      this.src = makeSvgImg(p.id.toUpperCase());
    };

    var body = document.createElement("div");
    body.className = "card-body";

    var title = document.createElement("div");
    title.className = "card-title";
    title.textContent = p.name;

    var price = document.createElement("div");
    price.className = "card-price";
    price.textContent = money(p.priceRMB);

    body.appendChild(title);
    body.appendChild(price);
    d.appendChild(img);
    d.appendChild(body);
    grid.appendChild(d);
  });
}

function openDetail(p) {
  selColor = p.colors.slice(0, 1).shift();
  selSize = p.sizes.slice(0, 1).shift();
  var box = document.getElementById("detail-body");
  box.innerHTML = "";

  var img = document.createElement("img");
  img.src = p.image;
  img.style.cssText = "width:100%;max-height:360px;object-fit:cover;border-radius:6px;margin-bottom:10px;";
  img.onerror = function() {
    this.onerror = null;
    this.src = makeSvgImg(p.id.toUpperCase());
  };

  var h3 = document.createElement("h3");
  h3.textContent = p.name;

  var pr = document.createElement("div");
  pr.style.cssText = "font-weight:700;font-size:1.1rem;margin:6px 0;";
  pr.textContent = money(p.priceRMB);

  var desc = document.createElement("p");
  desc.style.cssText = "font-size:0.85rem;color:#444;white-space:pre-line;margin-bottom:10px;";
  desc.textContent = p.desc;

  var cWrap = document.createElement("div");
  cWrap.innerHTML = "<strong>Màu sắc:</strong>";
  var cChips = document.createElement("div");
  cChips.className = "chips";
  p.colors.forEach(function(c, i) {
    var b = document.createElement("button");
    b.className = i === 0 ? "chip active" : "chip";
    b.textContent = c;
    b.onclick = function() {
      selColor = c;
      cChips.querySelectorAll(".chip").forEach(function(x) { x.className = "chip"; });
      b.className = "chip active";
    };
    cChips.appendChild(b);
  });
  cWrap.appendChild(cChips);

  var sWrap = document.createElement("div");
  sWrap.innerHTML = "<strong>Kích cỡ:</strong>";
  var sChips = document.createElement("div");
  sChips.className = "chips";
  p.sizes.forEach(function(s, i) {
    var b = document.createElement("button");
    b.className = i === 0 ? "chip active" : "chip";
    b.textContent = s;
    b.onclick = function() {
      selSize = s;
      sChips.querySelectorAll(".chip").forEach(function(x) { x.className = "chip"; });
      b.className = "chip active";
    };
    sChips.appendChild(b);
  });
  sWrap.appendChild(sChips);

  var link = document.createElement("a");
  link.href = p.link;
  link.target = "_blank";
  link.className = "btn-outline";
  link.textContent = "Xem ảnh gốc";

  var addBtn = document.createElement("button");
  addBtn.className = "btn-full";
  addBtn.textContent = "Thêm vào giỏ";
  addBtn.onclick = function() {
    cart.push({ name: p.name, priceRMB: p.priceRMB, color: selColor, size: selSize });
    document.getElementById("cart-num").textContent = cart.length;
    closeM("m-detail");
    openCart();
  };

  box.appendChild(img);
  box.appendChild(h3);
  box.appendChild(pr);
  box.appendChild(desc);
  box.appendChild(cWrap);
  box.appendChild(sWrap);
  box.appendChild(link);
  box.appendChild(addBtn);

  document.getElementById("m-detail").classList.add("open");
}

function openCart() {
  var list = document.getElementById("cart-list");
  list.innerHTML = "";
  var sum = 0;
  if (cart.length === 0) {
    list.innerHTML = "<p style='color:#888;'>Giỏ hàng đang trống.</p>";
  } else {
    cart.forEach(function(it, idx) {
      sum += it.priceRMB;
      var r = document.createElement("div");
      r.style.cssText = "display:flex;justify-content:space-between;border-bottom:1px solid #eee;padding:8px 0;font-size:0.88rem;";
      r.innerHTML = "<div><strong>" + it.name + "</strong><br>" + it.color + " | " + it.size + "<br>" + money(it.priceRMB) + "</div>";
      var del = document.createElement("button");
      del.textContent = "Xóa";
      del.style.cssText = "background:none;border:none;color:#999;";
      del.onclick = function() {
        cart.splice(idx, 1);
        document.getElementById("cart-num").textContent = cart.length;
        openCart();
      };
      r.appendChild(del);
      list.appendChild(r);
    });
  }
  document.getElementById("cart-sum").textContent = "Tạm tính: " + money(sum);
  document.getElementById("m-cart").classList.add("open");
}

function checkout() {
  if (cart.length === 0) return alert("Giỏ hàng trống!");
  var sum = 0;
  var txt = cart.map(function(it, i) {
    sum += it.priceRMB;
    return (i + 1) + ". " + it.name + " (" + it.color + " - " + it.size + "): " + money(it.priceRMB);
  }).join("\n");
  var full = "ĐƠN HÀNG HDSTUDIO122 ORDER®\n" + txt + "\nTổng cộng: " + money(sum);
  savedOrders.unshift(full);
  try {
    localStorage.setItem("hd_orders", JSON.stringify(savedOrders));
  } catch (e) {}
  if (navigator.clipboard) navigator.clipboard.writeText(full);
  alert("Đã tạo đơn & sao chép nội dung! Bấm OK để gửi tin nhắn cho shop.");
  window.open(CONTACT, "_blank");
}

function openInfo(t) {
  var title = document.getElementById("info-title");
  var body = document.getElementById("info-body");
  if (t === "about") {
    title.textContent = "Giới thiệu";
    body.textContent = "HDSTUDIO122 ORDER® — Chuyên nhận order hàng tuyển chọn. Chọn mẫu, kích cỡ và tạo đơn trực tiếp trên web, sau đó gửi mã đơn qua tin nhắn cho shop để chốt hàng.";
  } else if (t === "rate") {
    title.textContent = "Tỷ giá quy đổi";
    body.textContent = "1 tệ = " + RATES.JPY + " ¥ JPY\n1 tệ = " + RATES.VND.toLocaleString("vi-VN") + " ₫ VND";
  } else {
    title.textContent = "Đơn hàng đã lưu";
    body.textContent = savedOrders.length ? savedOrders.join("\n-----------------\n") : "Chưa có đơn hàng nào được lưu.";
  }
  document.getElementById("m-info").classList.add("open");
}

function closeM(id) {
  var el = document.getElementById(id);
  if (el) el.classList.remove("open");
}

render();
