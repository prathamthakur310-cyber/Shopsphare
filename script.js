const products = [
  {id:1,name:"Studio Wireless Headphones",category:"Electronics",price:2499,old:3299,rating:"4.8 ★",tag:"BESTSELLER",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30b?w=700&q=80"},
  {id:2,name:"Everyday Classic Sneakers",category:"Fashion",price:1899,old:2499,rating:"4.7 ★",tag:"POPULAR",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=80"},
  {id:3,name:"Minimal Ceramic Vase",category:"Home",price:899,old:1199,rating:"4.6 ★",tag:"NEW",image:"https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=700&q=80"},
  {id:4,name:"Urban Everyday Backpack",category:"Accessories",price:1499,old:1999,rating:"4.8 ★",tag:"TRENDING",image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&q=80"},
  {id:5,name:"Smart Watch Series One",category:"Electronics",price:3299,old:4299,rating:"4.5 ★",tag:"NEW",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&q=80"},
  {id:6,name:"Essential Cotton T-Shirt",category:"Fashion",price:699,old:999,rating:"4.7 ★",tag:"EVERYDAY PICK",image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700&q=80"},
  {id:7,name:"Modern Table Lamp",category:"Home",price:1299,old:1699,rating:"4.6 ★",tag:"DESIGN PICK",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700&q=80"},
  {id:8,name:"Classic Sunglasses",category:"Accessories",price:999,old:1399,rating:"4.5 ★",tag:"POPULAR",image:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700&q=80"}
];

const money = value => "₹" + value.toLocaleString("en-IN");
let activeCategory = "All";
let searchTerm = "";
let cart = JSON.parse(localStorage.getItem("shopsphere-cart") || "[]");

const grid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");

function renderProducts() {
  let shown = products.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(searchTerm) || p.category.toLowerCase().includes(searchTerm))
  );
  const sort = document.getElementById("sortSelect").value;
  if (sort === "low") shown.sort((a,b) => a.price-b.price);
  if (sort === "high") shown.sort((a,b) => b.price-a.price);
  document.getElementById("resultCount").textContent = `${shown.length} product${shown.length===1?"":"s"}`;
  document.getElementById("emptyState").hidden = shown.length > 0;
  grid.innerHTML = shown.map(p => `
    <article class="product-card">
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <span class="product-tag">${p.tag}</span>
        <button class="quick-add" data-add="${p.id}">＋ Add to cart</button>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <h3 class="product-name">${p.name}</h3>
        <div class="price-line"><span class="price">${money(p.price)}</span><span class="old-price">${money(p.old)}</span><span class="rating">${p.rating}</span></div>
      </div>
    </article>`).join("");
  document.querySelectorAll("[data-category]").forEach(btn => {
    btn.classList.toggle("selected", btn.dataset.category === activeCategory && btn.classList.contains("chip"));
    btn.classList.toggle("active", btn.dataset.category === activeCategory && btn.classList.contains("nav-category"));
  });
}

function saveCart() {
  localStorage.setItem("shopsphere-cart", JSON.stringify(cart));
  renderCart();
}
function addToCart(id) {
  const item = cart.find(x => x.id === id);
  if (item) item.qty++;
  else cart.push({id,qty:1});
  saveCart();
  showToast("Added to your cart");
}
function renderCart() {
  const count = cart.reduce((sum,item) => sum + item.qty, 0);
  document.getElementById("cartCount").textContent = count;
  const items = cart.map(item => ({...products.find(p=>p.id===item.id),qty:item.qty})).filter(p=>p.id);
  document.getElementById("cartItems").innerHTML = items.length ? items.map(p => `
    <div class="cart-row">
      <img src="${p.image}" alt="${p.name}">
      <div><h3>${p.name}</h3><p>${money(p.price)}</p>
        <div class="quantity"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${p.qty}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button></div>
      </div>
      <button class="remove-item" data-remove="${p.id}" aria-label="Remove ${p.name}">×</button>
    </div>`).join("") : '<div class="cart-empty">Your cart is waiting for something good.<br><br>Explore the collection to get started.</div>';
  const subtotal = items.reduce((sum,p)=>sum+p.price*p.qty,0);
  document.getElementById("subtotal").textContent = money(subtotal);
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(()=>toast.classList.remove("show"),2200);
}
function openCart() {
  cartDrawer.classList.add("open"); overlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden","false");
}
function closeCart() {
  cartDrawer.classList.remove("open"); overlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden","true");
}

grid.addEventListener("click", e => {
  const button = e.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});
document.getElementById("cartItems").addEventListener("click", e => {
  const qty = e.target.closest("[data-qty]");
  const remove = e.target.closest("[data-remove]");
  if (qty) {
    const item = cart.find(x=>x.id===Number(qty.dataset.qty));
    item.qty += Number(qty.dataset.change);
    if (item.qty <= 0) cart = cart.filter(x=>x.id!==item.id);
    saveCart();
  }
  if (remove) { cart = cart.filter(x=>x.id!==Number(remove.dataset.remove)); saveCart(); }
});
document.querySelectorAll("[data-category]").forEach(btn => btn.addEventListener("click",()=>{
  activeCategory=btn.dataset.category; renderProducts();
}));
document.getElementById("searchForm").addEventListener("submit",e=>{
  e.preventDefault(); searchTerm=document.getElementById("searchInput").value.trim().toLowerCase(); renderProducts();
  document.getElementById("shop").scrollIntoView({behavior:"smooth"});
});
document.getElementById("searchInput").addEventListener("input",e=>{
  searchTerm=e.target.value.trim().toLowerCase(); renderProducts();
});
document.getElementById("sortSelect").addEventListener("change",renderProducts);
document.getElementById("cartBtn").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart();});
document.getElementById("checkoutBtn").addEventListener("click",()=>{
  if (!cart.length) return showToast("Your cart is empty");
  showToast("Demo project: checkout is not connected yet");
});
document.getElementById("accountBtn").addEventListener("click",()=>showToast("Account feature coming soon"));
document.getElementById("newsletterForm").addEventListener("submit",e=>{
  e.preventDefault(); showToast("Thanks for subscribing!"); e.target.reset();
});
renderProducts();
renderCart();