var CONTACT = "https://line.me";
var RATES = { JPY: 22, VND: 3600, RMB: 1 };

// BẠN TỰ THAY ĐỔI SẢN PHẨM Ở ĐÂY
var PRODUCTS = [
  {
    id: "sp1",
    name: "Áo Phao Lông Vũ Viền Khóa 3 Màu (403233)",
    priceRMB: 400,
    colors: ["Xanh Navy", "Trắng Kem", "Đen Bóng"],
    sizes: ["Size 1", "Size 2", "Size 3", "Size 4", "Size 5", "Size 6"],
    desc: "• Vải bóng Longue Saison, mũ tháo rời.\n• Ngực/Dài: S1(108/64) S2(112/66) S3(116/68) S4(120/70) S5(124/72) S6(128/74)",
    link: "https://wecatalog.cn",
    image: "1798819654260.jpg"
  },
  {
    id: "sp2",
    name: "Sản phẩm mẫu số 2 (Bạn tự đổi tên)",
    priceRMB: 500,
    colors: ["Đen", "Trắng"],
    sizes: ["S", "M", "L"],
    desc: "• Mô tả chi tiết sản phẩm số 2.",
    link: "https://wecatalog.cn",
    image: "ao2.jpg"
  }
];

var curr = "JPY";
var cart = [];
var savedOrders = JSON.parse(localStorage.getItem("hd_orders") || "[]");
var selColor = "";
var selSize = "";

function money(rmb) {
  var v = Math.round(rmb * RATES[curr]);
  if (curr === "JPY") return "¥" + v.toLocaleString("ja-JP");
  if (curr === "VND") return v.toLocaleString("vi-VN") + " ₫";
  return v + " tệ";
}

function setCurr(c) {
  curr = c;
  ["JPY", "VND", "RMB"].forEach(function(k) {
    document.getElementById("c-" + k).className = k === c ? "curr-btn active" : "curr-btn";
  });
  render();
}

function render() {
  var q = document.getElementById("q").value.toLowerCase();
  var list = PRODUCTS.filter(function(p) { return p.name.toLowerCase().indexOf(q) !== -1; });
  var grid = document.getElementById("grid");
  grid.innerHTML = "";
  list.forEach(function(p) {
    var d = document.createElement("div");
    d.className = "card";
    d.onclick = function() { openDetail(p); };
    var fb = "https://placehold.co" + encodeURIComponent(p.id);
    d.innerHTML = "<img src='" + p.image + "' onerror=\"this.src='" + fb + "'\"><div class='card-body'><div class='card-title'>" + p.name + "</div><div class='card-price'>" + money(p.priceRMB) + "</div></div>";
    grid.appendChild(d);
  });
}

function openDetail(p) {
  selColor = p.colors[0];
  selSize = p.sizes[0];
  var fb = "https://placehold.co" + encodeURIComponent(p.id);
  var box = document.getElementById("detail-body");
  box.innerHTML = "<img src='" + p.image + "' onerror=\"this.src='" + fb + "'\" style='width:100%;max-height:360px;object-fit:cover;border-radius:6px;margin-bottom:10px;'>" +
    "<h3>" + p.name + "</h3><div style='font-weight:700;font-size:1.1rem;margin:6px 0;'>" + money(p.priceRMB) + "</div>" +
    "<p style='font-size:0.85rem;color:#444;white-space:pre-line;margin-bottom:10px;'>" + p.desc + "</p>" +
    "<div><strong>Màu sắc:</strong><div class='chips' id='ch-color'></div></div>" +
    "<div><strong>Kích cỡ:</strong><div class='chips' id='ch-size'></div></div>" +
    "<a href='" + p.link + "' target='_blank' class='btn-outline'>Xem ảnh gốc</a>" +
    "<button class='btn-full' id='btn-add-cart'>Thêm vào giỏ</button>";

  p.colors.forEach(function(c, i) {
    var b = document.createElement("button");
    b.className = i === 0 ? "chip active" : "chip";
    b.textContent = c;
    b.onclick = function() {
      selColor = c;
      document.querySelectorAll("#ch-color .chip").forEach(function(x) { x.className = "chip"; });
      b.className = "chip active";
    };
    document.getElementById("ch-color").appendChild(b);
  });

  p.sizes.forEach(function(s, i) {
    var b = document.createElement("button");
    b.className = i === 0 ? "chip active" : "chip";
    b.textContent = s;
    b.onclick = function() {
      selSize = s;
      document.querySelectorAll("#ch-size .chip").forEach(function(x) { x.className = "chip"; });
      b.className = "chip active";
    };
    document.getElementById("ch-size").appendChild(b);
  });

  document.getElementById("btn-add-cart").onclick = function() {
    cart.push({ name: p.name, priceRMB: p.priceRMB, color: selColor, size: selSize });
    document.getElementById("cart-num").textContent = cart.length;
    closeM("m-detail");
    openCart();
  };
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
      del.onclick = function() { cart.splice(idx, 1); document.getElementById("cart-num").textContent = cart.length; openCart(); };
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
  localStorage.setItem("hd_orders", JSON.stringify(savedOrders));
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

function closeM(id) { document.getElementById(id).classList.remove("open"); }
render();
