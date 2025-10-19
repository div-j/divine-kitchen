/* Shared cart logic for Divine Kitchen
   - Stores cart in localStorage under key 'divine_cart_v1'
   - Exposes addToCart, removeFromCart, clearCart on window.cart
   - Updates #cartBadge and renders modal #cartModal
*/
(function(){
  const CART_KEY = 'divine_cart_v1';
  function loadCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch { return {}; } }
  function saveCart(cart){ try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch{} }
  function cartCount(){ const c = loadCart(); return Object.values(c).reduce((s,n)=>s+n,0); }
  function formatCurrency(n){ return Number(n).toFixed(2); }

  function getProductsMap(){
    const map = {};
    if(window.products && Array.isArray(window.products)){
      for(const p of window.products) map[p.id] = p;
    }
    return map;
  }

  function updateBadge(){
    const badge = document.getElementById('cartBadge');
    if(!badge) return;
    const count = cartCount();
    badge.textContent = count;
    if(count===0) badge.classList.add('visually-hidden'); else badge.classList.remove('visually-hidden');
  }

  function renderCartModal(){
    const body = document.getElementById('cartModalBody');
    const totalEl = document.getElementById('cartTotal');
    if(!body || !totalEl) return;
    const cart = loadCart();
    const products = getProductsMap();
    body.innerHTML = '';
    let total = 0;
    if(Object.keys(cart).length===0){
      body.innerHTML = '<p>Your cart is empty.</p>';
      totalEl.textContent = '0.00';
      return;
    }
    for(const [id, qty] of Object.entries(cart)){
      const pid = parseInt(id,10);
      const p = products[pid];
      const name = p ? p.name : `Item ${id}`;
      const price = p ? (p.price||0) : 0;
      const subtotal = price * qty;
      total += subtotal;
      body.insertAdjacentHTML('beforeend', `
        <div class="d-flex align-items-center justify-content-between mb-3" data-item-id="${id}">
          <div class="d-flex align-items-center gap-3">
            <img src="${p && p.image ? p.image : 'images/semovita.svg'}" alt="${p && p.alt ? p.alt : name}" width="64" height="48" class="img-fluid rounded">
            <div>
              <strong>${name}</strong><br>
              <small>${qty} × $${formatCurrency(price)}</small>
            </div>
          </div>
          <div>
            <button class="btn btn-sm btn-outline-danger" data-remove-id="${id}">Remove</button>
          </div>
        </div>
      `);
    }
    totalEl.textContent = formatCurrency(total);
  }

  function addToCart(id, qty=1){
    const cart = loadCart();
    cart[id] = (cart[id]||0) + qty;
    saveCart(cart);
    updateBadge();
  }

  function removeFromCart(id){
    const cart = loadCart();
    if(cart[id]) delete cart[id];
    saveCart(cart);
    updateBadge();
    renderCartModal();
  }

  function clearCart(){ saveCart({}); updateBadge(); renderCartModal(); }

  // delegated listeners
  document.addEventListener('click', function(e){
    if(e.target.matches('.add-cart')){
      const id = e.target.dataset.id;
      if(!id) return;
      addToCart(id, 1);
      // tiny feedback
      const prev = e.target.textContent;
      e.target.textContent = 'Added';
      setTimeout(()=> e.target.textContent = prev, 800);
    }
    if(e.target.matches('[data-remove-id]')){
      const id = e.target.getAttribute('data-remove-id');
      if(!id) return;
      removeFromCart(id);
    }
    if(e.target.id === 'checkoutBtn'){
      // simple client-side checkout: clear cart and close modal
      clearCart();
      const modalEl = document.getElementById('cartModal');
      const modal = bootstrap.Modal.getInstance(modalEl);
      if(modal) modal.hide();
      alert('Thank you! Order placed (demo).');
    }
  }, false);

  // update modal content when opened
  document.addEventListener('DOMContentLoaded', ()=>{
    updateBadge();
    const cartModalEl = document.getElementById('cartModal');
    if(cartModalEl){
      cartModalEl.addEventListener('show.bs.modal', renderCartModal);
    }
  });

  // expose for debugging
  window.cart = { addToCart, removeFromCart, clearCart, loadCart, saveCart };
})();
