import React, { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, Bell, Check, ChevronDown, Clock3, Copy, Flame,
  Home, MapPin, Minus, Plus, Search, ShoppingBag, Users, Utensils,
  Wallet, X, Menu as MenuIcon, PackageCheck, Bike, ChefHat
} from "lucide-react";
import { menuItems as starterMenu, sampleGroups } from "./data";
import { api } from "./api";
import { getBulkPricing } from "./bulkOrder";

const money = (n) => `₹${n}`;

function App() {
  const [page, setPage] = useState("home");
  const [activeTab, setActiveTab] = useState("For you");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState(null);
  const [groups, setGroups] = useState(sampleGroups);
  const [menuItems, setMenuItems] = useState(starterMenu);
  const [loading, setLoading] = useState(false);
  const userId = "demo-student";
  const [cart, setCart] = useState({});
  const [orderCode, setOrderCode] = useState("");
  const [groupName, setGroupName] = useState("Room 204 dinner plan");
  const [hostel, setHostel] = useState("Boys Hostel 2");
  const [joinCode, setJoinCode] = useState("");
  const [notice, setNotice] = useState("");
  const [bulkCart, setBulkCart] = useState({});
  const [bulkOrderCode, setBulkOrderCode] = useState("");

  React.useEffect(() => {
    Promise.all([api.getMenu(), api.getGroups()])
      .then(([menu, groupList]) => {
        if (menu.length) setMenuItems(menu);
        setGroups(groupList);
      })
      .catch(() => toast("Backend not connected. Start the backend to load saved data."));
  }, []);

  const cartItems = useMemo(() => menuItems.filter(item => cart[item.id] > 0), [cart]);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0);
  const delivery = subtotal > 399 ? 0 : 25;
  const total = subtotal + delivery;
  const itemCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const bulkItems = menuItems.filter(item => bulkCart[item.id] > 0);
  const bulkCount = Object.values(bulkCart).reduce((sum, quantity) => sum + quantity, 0);
  const bulkSubtotal = bulkItems.reduce((sum, item) => sum + item.price * bulkCart[item.id], 0);
  const bulkPricing = getBulkPricing(bulkCount, bulkSubtotal);
  const bulkDelivery = bulkPricing.discountedSubtotal > 399 ? 0 : 25;

  const toast = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2400);
  };

  const refreshCart = async (groupId) => {
    if (!groupId) return;
    const result = await api.getCart(groupId);
    setCart(result.cart || {});
  };

  const changeItem = async (id, change) => {
    if (!group?.id) {
      toast("Create or join a group first.");
      return;
    }
    try {
      const result = await api.updateCart(group.id, {
        menuItemId: id,
        change,
        userId
      });
      setCart(result.cart || {});
    } catch (error) {
      toast(error.message);
    }
  };

  const addItem = (id) => changeItem(id, 1);
  const removeItem = (id) => changeItem(id, -1);

  const createGroup = async (e) => {
    e.preventDefault();
    try {
      const newGroup = await api.createGroup({ name: groupName, hostel, userId });
      setGroup(newGroup);
      setGroups(prev => [newGroup, ...prev]);
      setCart({});
      setPage("menu");
      toast("Your group is ready. Invite your friends!");
    } catch (error) {
      toast(error.message);
    }
  };

  const joinGroup = async (e) => {
    e.preventDefault();
    try {
      const joined = await api.joinGroup({ code: joinCode, userId });
      setGroup(joined);
      await refreshCart(joined.id);
      setPage("menu");
      toast(`Joined ${joined.name}`);
    } catch (error) {
      toast(error.message);
    }
  };

  const startGroup = async (g) => {
    try {
      const joined = await api.joinGroup({ code: g.code, userId });
      setGroup(joined);
      await refreshCart(joined.id);
      setPage("menu");
    } catch (error) {
      toast(error.message);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(group?.code || "HOSTEL7");
      toast("Invite code copied");
    } catch {
      toast(`Invite code: ${group?.code || "HOSTEL7"}`);
    }
  };

  const goHome = () => setPage("home");
  const categories = ["For you", "Meals", "Rolls", "Pizza", "Burgers", "Drinks", "Snacks"];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={goHome} aria-label="Campus Circles home">
            <span className="brand-mark"><Utensils size={19} /></span>
            <span>campus<span className="brand-accent">circles</span><small>food tastes better together</small></span>
          </button>
          <div className="campus-location"><MapPin size={16} /><span><b>IIIT Bhagalpur</b><small>Campus delivery</small></span><ChevronDown size={15} /></div>
          <div className="header-actions">
            <button className="icon-btn" onClick={() => toast("You're all caught up")} aria-label="Notifications"><Bell size={19} /></button>
            <button className="profile-pill" onClick={() => toast("Demo profile: Student")}>S <span>Student</span></button>
          </div>
        </div>
      </header>

      <main>
        {page === "home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow"><span className="live-dot" /> MADE FOR CAMPUS LIFE</span>
                <h1>Good food.<br /><em>Great company.</em></h1>
                <p>Make one order, split the bill, and get everyone’s favourites delivered together.</p>
                <div className="hero-actions">
                  <button className="btn btn-primary" onClick={() => setPage("create")}>Create a group <ArrowRight size={17} /></button>
                  <button className="btn btn-light" onClick={() => setPage("join")}>Join with code</button>
                </div>
                <div className="hero-actions"><button className="btn btn-light" onClick={() => setPage("bulk")}>Group Feast</button></div>
                <div className="hero-note"><Users size={15} /> Your hostel gang is just one link away</div>
              </div>
              <div className="hero-art">
                <div className="food-orbit orbit-one">🍕</div><div className="food-orbit orbit-two">🍔</div>
                <div className="food-orbit orbit-three">🍟</div>
                <div className="plate"><span>🍱</span></div>
                <div className="floating-card"><div className="avatar-stack"><i>R</i><i>A</i><i>K</i><i>+</i></div><span><b>4 friends</b><small>ordering together</small></span><Check size={18} /></div>
              </div>
            </section>

            <section className="quick-stats">
              <div><span className="stat-icon orange"><Users size={18} /></span><b>One shared cart</b><small>Everyone adds their picks</small></div>
              <div><span className="stat-icon green"><Wallet size={18} /></span><b>Split it fairly</b><small>Pay only for your food</small></div>
              <div><span className="stat-icon purple"><Bike size={18} /></span><b>One campus drop</b><small>Less waiting, one delivery</small></div>
            </section>

            <section className="section-block">
              <div className="section-heading"><div><span className="eyebrow muted">THE CAMPUS FEED</span><h2>What’s happening nearby?</h2></div><button className="text-link" onClick={() => setPage("join")}>See all groups <ArrowRight size={15} /></button></div>
              <div className="group-grid">
                {groups.slice(0, 3).map((g, index) => (
                  <article className="group-card" key={g.code}>
                    <div className={`group-emoji group-${index % 3}`}>{index === 0 ? "🌙" : index === 1 ? "🍗" : "🍕"}</div>
                    <div className="group-card-content"><span className="group-status"><span /> {g.status}</span><h3>{g.name}</h3><p><MapPin size={13} /> {g.hostel}</p><div className="group-card-bottom"><span><Users size={14} /> {g.members} members</span><button onClick={() => startGroup(g)}>Join group <ArrowRight size={14} /></button></div></div>
                  </article>
                ))}
              </div>
            </section>

            <section className="section-block food-section">
              <div className="section-heading"><div><span className="eyebrow muted">A LITTLE SOMETHING</span><h2>Popular around campus</h2></div><span className="subtle-note"><Flame size={15} /> Student favourites</span></div>
              <div className="food-grid">
                {menuItems.slice(0, 4).map(item => <FoodCard key={item.id} item={item} quantity={cart[item.id] || 0} onAdd={() => addItem(item.id)} onRemove={() => removeItem(item.id)} />)}
              </div>
            </section>
          </>
        )}

        {page === "create" && (
          <section className="form-page">
            <button className="back-link" onClick={goHome}><ArrowLeft size={16} /> Back to home</button>
            <div className="form-card">
              <div className="form-illustration">👯</div><span className="eyebrow muted">START SOMETHING DELICIOUS</span>
              <h1>Create your group</h1><p>Set up a shared order and invite your hostel friends to add their favourites.</p>
              <form onSubmit={createGroup}>
                <label>Give your group a name</label><input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="e.g. Saturday night snacks" />
                <label>Delivery location</label><div className="select-wrap"><MapPin size={16} /><select value={hostel} onChange={e => setHostel(e.target.value)}><option>Boys Hostel 2</option><option>Boys Hostel 1</option><option>Girls Hostel 1</option><option>Academic Block</option><option>Main Gate</option></select><ChevronDown size={15} /></div>
                <div className="info-strip"><Clock3 size={16} /><span>Friends can add items before you place the order.</span></div>
                <button className="btn btn-primary full-btn" type="submit">Create group <ArrowRight size={17} /></button>
              </form>
            </div>
          </section>
        )}

        {page === "bulk" && (
          <section className="workspace bulk-workspace">
            <button className="back-link" onClick={goHome}><ArrowLeft size={16} /> Back to campus</button>
            <div className="page-title"><span className="eyebrow muted">ONE BUYER · ONE LARGE ORDER</span><h1>Group Bulk Order</h1><p>Build a single cart for your office, party, or gathering. No invites needed.</p></div>
            <div className="bulk-layout">
              <div className="menu-grid bulk-menu-grid">
                {menuItems.map(item => <FoodCard key={item.id} item={item} quantity={bulkCart[item.id] || 0} onAdd={() => setBulkCart(prev => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }))} onRemove={() => setBulkCart(prev => ({ ...prev, [item.id]: Math.max(0, (prev[item.id] || 0) - 1) }))} />)}
              </div>
              <aside className="cart-preview bulk-summary">
                <div className="cart-title"><h3>Bulk cart</h3><span>{bulkCount} items</span></div>
                {bulkItems.length === 0 ? <div className="cart-empty"><span>🛒</span><b>Your bulk cart is empty</b><small>Add quantities for your group.</small></div> : bulkItems.map(item => <div className="mini-cart-item" key={item.id}><span>{item.emoji}</span><div><b>{item.name}</b><small>{money(item.price)} × {bulkCart[item.id]}</small></div><strong>{money(item.price * bulkCart[item.id])}</strong></div>)}
                <div className="bulk-tier-list">{[{ min: 10, label: "10–19 items", rate: "10%" }, { min: 20, label: "20–39 items", rate: "15%" }, { min: 40, label: "40+ items", rate: "25%" }].map(tier => <div className={bulkCount >= tier.min ? "bulk-tier active" : "bulk-tier"} key={tier.min}><span>{tier.label}</span><b>{tier.rate} off</b></div>)}</div>
                {bulkPricing.nextTier && <div className="bulk-progress"><div className="bulk-progress-track"><span style={{ width: `${Math.min(100, bulkCount / bulkPricing.nextTier.min * 100)}%` }} /></div><small>{Math.max(0, bulkPricing.nextTier.min - bulkCount)} more item{bulkPricing.nextTier.min - bulkCount === 1 ? "" : "s"} to unlock {bulkPricing.nextTier.label}</small></div>}
                <div className="cart-total"><span>Original subtotal</span><b>{money(bulkSubtotal)}</b></div>
                <div className="cart-total"><span>{bulkPricing.tier?.label || "Discount"}</span><b className="green-text">− {money(bulkPricing.savings)}</b></div>
                <div className="cart-total"><span>Discounted subtotal</span><b>{money(bulkPricing.discountedSubtotal)}</b></div>
                <div className="cart-total"><span>Delivery</span><b>{bulkDelivery ? money(bulkDelivery) : "FREE"}</b></div>
                <button className="btn btn-primary full-btn" disabled={!bulkCount} onClick={async () => { try { const order = await api.placeBulkOrder({ buyerName: "Student", hostel: "Boys Hostel 2", items: bulkItems.map(item => ({ menuItemId: item._id || item.id, quantity: bulkCart[item.id] })) }); setBulkOrderCode(order.orderCode); setBulkCart({}); setPage("bulk-confirmation"); } catch (error) { toast(error.message); } }}>Place bulk order <ArrowRight size={16} /></button>
              </aside>
            </div>
          </section>
        )}
        {page === "bulk-confirmation" && <section className="form-page tracking-page"><div className="success-mark"><Check size={30} /></div><span className="eyebrow muted">BULK ORDER CONFIRMED</span><h1>Your group order is placed!</h1><p className="tracking-sub">One buyer, one order. Order #{bulkOrderCode}</p><button className="btn btn-primary" onClick={goHome}>Back to campus <Home size={16} /></button></section>}

        {page === "join" && (
          <section className="form-page">
            <button className="back-link" onClick={goHome}><ArrowLeft size={16} /> Back to home</button>
            <div className="form-card">
              <div className="form-illustration">🔗</div><span className="eyebrow muted">YOUR FRIENDS ARE WAITING</span>
              <h1>Join a group</h1><p>Enter the invite code shared by your friend. You’ll be added to their group order.</p>
              <form onSubmit={joinGroup}>
                <label>Group invite code</label><input className="code-input" value={joinCode} onChange={e => setJoinCode(e.target.value)} placeholder="e.g. HOSTEL7" autoCapitalize="characters" />
                <div className="info-strip"><Users size={16} /><span>Ask your group host for the invite code.</span></div>
                <button className="btn btn-primary full-btn" type="submit">Find my group <ArrowRight size={17} /></button>
              </form>
            </div>
          </section>
        )}

        {page === "menu" && (
          <section className="workspace">
            <button className="back-link" onClick={goHome}><ArrowLeft size={16} /> Back to campus</button>
            <div className="group-banner">
              <div><span className="eyebrow">YOUR GROUP ORDER</span><h1>{group?.name || "Late night cravings"}</h1><p><MapPin size={14} /> {group?.hostel || "Boys Hostel 2"} <span className="dot-sep">·</span> <Users size={14} /> {group?.members || 4} members</p></div>
              <div className="invite-box"><small>INVITE CODE</small><b>{group?.code || "HOSTEL7"}</b><button onClick={copyCode}><Copy size={14} /> Copy</button></div>
            </div>
            <div className="menu-toolbar"><div><span className="eyebrow muted">PICK YOUR FAVOURITES</span><h2>Today's menu</h2></div><div className="search-box"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search dishes" /></div></div>
            <div className="category-row">{categories.map(c => <button className={activeTab === c ? "category active" : "category"} key={c} onClick={() => setActiveTab(c)}>{c}</button>)}</div>
            <div className="menu-layout"><div className="menu-grid">
              {menuItems.filter(item => (activeTab === "For you" || item.category === activeTab) && `${item.name} ${item.restaurant}`.toLowerCase().includes(search.toLowerCase())).map(item => <FoodCard key={item.id} item={item} quantity={cart[item.id] || 0} onAdd={() => addItem(item.id)} onRemove={() => removeItem(item.id)} />)}
              {menuItems.filter(item => (activeTab === "For you" || item.category === activeTab) && `${item.name} ${item.restaurant}`.toLowerCase().includes(search.toLowerCase())).length === 0 && <div className="empty-state">No dishes found. Try another search.</div>}
            </div>
            <aside className="cart-preview"><div className="cart-title"><h3>Group cart</h3><span>{itemCount} items</span></div>
              {cartItems.length === 0 ? <div className="cart-empty"><span>🛒</span><b>Your cart is empty</b><small>Add something tasty to get started.</small></div> : <>
                {cartItems.map(item => <div className="mini-cart-item" key={item.id}><span>{item.emoji}</span><div><b>{item.name}</b><small>{money(item.price)} × {cart[item.id]}</small></div><strong>{money(item.price * cart[item.id])}</strong></div>)}
                <div className="cart-total"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="cart-total"><span>Delivery</span><b>{delivery === 0 ? "FREE" : money(delivery)}</b></div>
                <button className="btn btn-primary full-btn" onClick={() => setPage("cart")}>Review group cart <ArrowRight size={16} /></button>
              </>}
              <div className="cart-tip"><Users size={15} /> Everyone in the group can add their own items.</div>
            </aside></div>
          </section>
        )}

        {page === "cart" && (
          <section className="workspace narrow-workspace">
            <button className="back-link" onClick={() => setPage("menu")}><ArrowLeft size={16} /> Back to menu</button>
            <div className="page-title"><span className="eyebrow muted">ALMOST THERE</span><h1>Review your group order</h1><p>One order for the whole gang. Here's how the bill looks.</p></div>
            <div className="checkout-grid"><div className="checkout-card"><div className="card-heading"><h3>Items in the group cart</h3><span>{itemCount} items</span></div>
              {cartItems.length === 0 ? <div className="empty-state">Your group cart is empty. Go back and add some food.</div> : cartItems.map(item => <div className="checkout-item" key={item.id}><span className="checkout-emoji">{item.emoji}</span><div className="checkout-item-name"><b>{item.name}</b><small>{item.restaurant}</small></div><div className="quantity-control"><button onClick={() => removeItem(item.id)}><Minus size={13} /></button><b>{cart[item.id]}</b><button onClick={() => addItem(item.id)}><Plus size={13} /></button></div><strong>{money(item.price * cart[item.id])}</strong></div>)}
              <button className="text-link add-more" onClick={() => setPage("menu")}><Plus size={15} /> Add more items</button>
            </div><div className="checkout-card bill-card"><div className="card-heading"><h3>Bill summary</h3><Wallet size={18} /></div><div className="bill-row"><span>Item total</span><b>{money(subtotal)}</b></div><div className="bill-row"><span>Delivery fee</span><b>{delivery === 0 ? "FREE" : money(delivery)}</b></div><div className="bill-row"><span>Campus group offer</span><b className="green-text">- ₹0</b></div><div className="bill-divider" /><div className="bill-row grand-total"><span>Group total</span><b>{money(total)}</b></div>
              <div className="split-note"><Users size={17} /><div><b>How the split works</b><small>Each person pays for the items they added. Delivery is split equally at checkout.</small></div></div>
              <div className="member-split"><div className="member-avatar">S</div><div><b>You (host)</b><small>Your items + share of delivery</small></div><strong>{money(total)}</strong></div>
              <button className="btn btn-primary full-btn" disabled={cartItems.length === 0} onClick={async () => {
                try {
                  const order = await api.placeOrder(group.id);
                  setOrderCode(order.orderCode);
                  setPage("tracking");
                  setCart({});
                } catch (error) {
                  toast(error.message);
                }
              }}>Place demo order <ArrowRight size={16} /></button><p className="demo-caption">Prototype order · No payment will be collected</p>
            </div></div>
          </section>
        )}

        {page === "tracking" && (
          <section className="form-page tracking-page">
            <div className="success-mark"><Check size={30} /></div><span className="eyebrow muted">ORDER CONFIRMED</span><h1>Your food is on its way!</h1><p className="tracking-sub">Your group order has been placed successfully. Here's a sample delivery update.</p>
            <div className="tracking-card"><div className="tracking-top"><div><small>ORDER ID</small><b>#{orderCode || "CC-DEMO"}</b></div><span className="status-chip">Preparing</span></div><div className="tracking-route"><div className="route-line"><span className="route-step done"><Check size={13} /></span><span className="route-step current"><ChefHat size={14} /></span><span className="route-step"><Bike size={14} /></span><span className="route-step"><PackageCheck size={14} /></span></div><div className="route-labels"><span>Confirmed</span><span>Preparing</span><span>On the way</span><span>Delivered</span></div></div><div className="delivery-destination"><MapPin size={18} /><div><small>DELIVERING TO</small><b>{group?.hostel || "Boys Hostel 2"}</b></div></div><div className="eta-row"><Clock3 size={17} /><span>Estimated arrival</span><b>25–30 min</b></div></div>
            <button className="btn btn-primary" onClick={goHome}>Back to campus <Home size={16} /></button>
          </section>
        )}
      </main>

      <footer><div className="footer-inner"><span className="footer-brand">campus<span>circles</span></span><span>Made for late-night hostel cravings.</span><span>Student concept prototype · 2026</span></div></footer>
      {itemCount > 0 && page === "home" && <button className="floating-cart" onClick={() => { if (!group) setPage("create"); else setPage("cart"); }}><ShoppingBag size={18} /> {itemCount} items <b>{money(subtotal)}</b><ArrowRight size={16} /></button>}
      {notice && <div className="toast"><Check size={16} /> {notice}</div>}
    </div>
  );
}

function FoodCard({ item, quantity, onAdd, onRemove }) {
  return <article className="food-card"><div className="food-image"><span>{item.emoji}</span><small>{item.tag}</small></div><div className="food-info"><div><h3>{item.name}</h3><p>{item.restaurant}</p></div><div className="food-meta"><span><Clock3 size={13} /> {item.time}</span><b>{money(item.price)}</b></div><div className="food-action">{quantity === 0 ? <button onClick={onAdd}>ADD <Plus size={14} /></button> : <div className="quantity-control"><button onClick={onRemove}><Minus size={13} /></button><b>{quantity}</b><button onClick={onAdd}><Plus size={13} /></button></div>}<small>Inclusive of all taxes</small></div></div></article>;
}

export default App;
