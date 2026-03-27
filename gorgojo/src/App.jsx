import { useState, useEffect } from "react";

// ─── PRODUCTOS ────────────────────────────────────────────────────────────
const PRODUCT_LINES = [
  { id:"integral", name:"Integral MM Granos", color:"#8B2252", colorName:"guinda" },
  { id:"clasico",  name:"MM Clásico",         color:"#5A9E3A", colorName:"verde claro" },
  { id:"multi",    name:"MM Multigrano",       color:"#1A7BA4", colorName:"azul océano" },
  { id:"quinua",   name:"MM Quinua",           color:"#7B5EA7", colorName:"púrpura" },
];
const GRAMOS = [
  { g:400, label:"400g", style:"outline" },
  { g:600, label:"600g", style:"filled"  },
];
const PRODUCTS = PRODUCT_LINES.flatMap(line =>
  GRAMOS.map(gr => ({
    id:`${line.id}_${gr.g}`, lineId:line.id,
    name:`${line.name} ${gr.label}`, short:line.name,
    grams:gr.g, style:gr.style, color:line.color, colorName:line.colorName,
  }))
);

// ─── CONSTANTES ───────────────────────────────────────────────────────────
const PRIORITY = {
  QUIEBRE:      { label:"QUIEBRE TOTAL",  short:"QUIEBRE",  color:"#ef4444", bg:"#3f0f0f", icon:"🔴", order:0 },
  ROTACION:     { label:"ALTA ROTACIÓN",  short:"ROTACIÓN", color:"#f97316", bg:"#3f1f0a", icon:"🟠", order:1 },
  MANTENIMIENTO:{ label:"MANTENIMIENTO",  short:"MANT.",    color:"#84cc16", bg:"#1a2f0a", icon:"🟢", order:2 },
};
const SIZE = {
  GRANDE:  { label:"Grande (~30 panes)", slots:2, color:"#f59e0b" },
  MEDIANO: { label:"Mediano (~15 panes)", slots:1, color:"#60a5fa" },
};
const PTS_TABLE = {
  QUIEBRE:      { MEDIANO:2, GRANDE:4 },
  ROTACION:     { MEDIANO:1, GRANDE:1 },
  MANTENIMIENTO:{ MEDIANO:0, GRANDE:0 },
};
const getPts = (priority, size) => PTS_TABLE[priority][size];

const DISTANCE_TIERS = [
  { max:3,  baseRate:3, label:"Corta", range:"0–3 km",  color:"#22c55e" },
  { max:6,  baseRate:5, label:"Media", range:"3–6 km",  color:"#f59e0b" },
  { max:10, baseRate:7, label:"Larga", range:"6–10 km", color:"#ef4444" },
];
const MAX_KM   = 10;
const getTier  = km  => DISTANCE_TIERS.find(t => km <= t.max) ?? DISTANCE_TIERS[DISTANCE_TIERS.length-1];
const getPay   = (km, size) => getTier(km).baseRate * SIZE[size].slots;

const WAREHOUSE_MAX = 4;

const BADGES = [
  { min:0,   label:"Novato 🌱",          color:"#84cc16" },
  { min:50,  label:"Repartidor ⚡",       color:"#60a5fa" },
  { min:120, label:"Experto 🔥",          color:"#f97316" },
  { min:200, label:"Maestro Gorgojo 🏆",  color:"#f59e0b" },
];
const getBadge = pts => [...BADGES].reverse().find(t => pts >= t.min) ?? BADGES[0];

// ─── DATOS INICIALES ──────────────────────────────────────────────────────
const INIT_ORDERS = [
  { id:"P001", store:"Minimarket Don Carlos", zone:"Yanahuara",   priority:"QUIEBRE",      size:"GRANDE",  panes:30, km:2.1, address:"Av. Ejército 245",  eta:"09:00", assigned:null, done:false, notes:"Sin stock desde ayer",   products:["integral_600","clasico_600"] },
  { id:"P002", store:"Bodega El Sol",          zone:"Cayma",      priority:"QUIEBRE",      size:"MEDIANO", panes:15, km:5.4, address:"Calle Lima 88",     eta:"09:30", assigned:null, done:false, notes:"Cliente VIP",             products:["clasico_400","quinua_400"] },
  { id:"P003", store:"Naturista Vida Sana",    zone:"Cercado",    priority:"ROTACION",     size:"GRANDE",  panes:28, km:1.3, address:"Mercaderes 312",    eta:"10:00", assigned:null, done:false, notes:"Rota 3x semana",          products:["quinua_400","quinua_600","multi_400"] },
  { id:"P004", store:"Café Origen",            zone:"Miraflores", priority:"ROTACION",     size:"MEDIANO", panes:12, km:7.8, address:"Av. Dolores 198",   eta:"10:30", assigned:null, done:false, notes:"",                        products:["clasico_600"] },
  { id:"P005", store:"Bodega Torres",          zone:"Paucarpata", priority:"MANTENIMIENTO",size:"MEDIANO", panes:10, km:3.9, address:"Av. Kennedy 501",   eta:"11:00", assigned:null, done:false, notes:"Pedido semanal fijo",     products:["integral_400","clasico_400"] },
  { id:"P006", store:"Supermercado Fresco",    zone:"Sachaca",    priority:"MANTENIMIENTO",size:"MEDIANO", panes:14, km:4.6, address:"Calle Progreso 77", eta:"11:30", assigned:null, done:false, notes:"Reposición",              products:["multi_600","integral_600"] },
];
const INIT_DRIVERS = [
  { id:"D1", name:"Carlos M.", maxSlots:2, usedSlots:0, orders:[], pts:142, streak:5, deliveries:48, earningsToday:0, earningsWeek:86 },
  { id:"D2", name:"Rosa P.",   maxSlots:2, usedSlots:0, orders:[], pts:118, streak:3, deliveries:41, earningsToday:0, earningsWeek:72 },
];

const fonts = `@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;700&display=swap');`;

// ─── PRODUCT CHIP ─────────────────────────────────────────────────────────
function ProductChip({ productId, small, onRemove }) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return null;
  const filled = p.style === "filled";
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:filled?p.color+"33":"transparent", color:p.color, border:`${filled?"1.5":"1"}px solid ${p.color}`, borderRadius:5, padding:small?"2px 7px":"3px 9px", fontSize:small?10:11, fontWeight:700, letterSpacing:.4 }}>
      <span style={{ fontSize:7, opacity:.8 }}>{filled?"●●":"●"}</span>
      {small ? p.short : p.name}
      {onRemove && <span onClick={onRemove} style={{ marginLeft:3, cursor:"pointer", opacity:.6, fontSize:10 }}>✕</span>}
    </span>
  );
}

// ─── PRODUCT PICKER ───────────────────────────────────────────────────────
function ProductPicker({ selected, onChange }) {
  return (
    <div style={{ background:"#0e0a04", border:"1px solid #2a1f10", borderRadius:9, padding:12 }}>
      <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:10 }}>PRODUCTOS DEL PEDIDO</div>
      {PRODUCT_LINES.map(line => (
        <div key={line.id} style={{ marginBottom:10 }}>
          <div style={{ fontSize:10, color:line.color, fontWeight:700, letterSpacing:.8, marginBottom:5, display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ width:8, height:8, borderRadius:"50%", background:line.color, display:"inline-block" }}/>
            {line.name.toUpperCase()}
          </div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {GRAMOS.map(gr => {
              const pid  = `${line.id}_${gr.g}`;
              const isOn = selected.includes(pid);
              const filled = gr.style === "filled";
              return (
                <button key={pid} onClick={() => onChange(isOn ? selected.filter(x=>x!==pid) : [...selected,pid])} style={{ display:"flex", alignItems:"center", gap:5, background:isOn?(filled?line.color+"44":line.color+"22"):"#1a1208", color:isOn?line.color:"#a8895a", border:`${filled?"1.5":"1"}px solid ${isOn?line.color:"#2a1f10"}`, borderRadius:6, padding:"5px 12px", cursor:"pointer", fontSize:12, fontWeight:700, transition:"all .15s" }}>
                  <span style={{ fontSize:7 }}>{filled?"●●":"●"}</span>
                  {gr.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {selected.length > 0 && (
        <div style={{ marginTop:10, paddingTop:10, borderTop:"1px solid #2a1f10" }}>
          <div style={{ fontSize:10, color:"#a8895a", marginBottom:6 }}>SELECCIONADOS</div>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            {selected.map(pid => <ProductChip key={pid} productId={pid} small onRemove={() => onChange(selected.filter(x=>x!==pid))}/>)}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── APP PRINCIPAL ────────────────────────────────────────────────────────
export default function App() {
  const [orders,    setOrders]    = useState(INIT_ORDERS);
  const [drivers,   setDrivers]   = useState(INIT_DRIVERS);
  const [tab,       setTab]       = useState("pedidos");
  const [toast,     setToast]     = useState(null);
  const [selOrder,  setSelOrder]  = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filterP,   setFilterP]   = useState("ALL");
  const [animPts,   setAnimPts]   = useState({});
  const [addOpen,   setAddOpen]   = useState(false);

  useEffect(() => {
    const s = document.createElement("style");
    s.textContent = fonts + `
      *{box-sizing:border-box;margin:0;padding:0}
      html,body{background:#0e0a04;min-height:100vh}
      ::-webkit-scrollbar{width:5px}
      ::-webkit-scrollbar-track{background:#1a1208}
      ::-webkit-scrollbar-thumb{background:#f59e0b44;border-radius:3px}
      @keyframes slideIn{from{transform:translateY(-16px);opacity:0}to{transform:translateY(0);opacity:1}}
      @keyframes fadeUp{from{transform:translateY(10px);opacity:0}to{transform:translateY(0);opacity:1}}
      @keyframes ptsFloat{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-44px);opacity:0}}
      .fadein{animation:fadeUp .3s ease forwards}
      .pf{animation:ptsFloat 1.3s ease forwards;position:absolute;top:10px;right:14px;font-family:'Bebas Neue',sans-serif;font-size:26px;color:#f59e0b;pointer-events:none;z-index:10}
      input,select,textarea,button{font-family:'DM Sans',sans-serif}
    `;
    document.head.appendChild(s);
    return () => document.head.removeChild(s);
  }, []);

  const showToast = (msg, color="#f59e0b") => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 3000);
  };

  const usedWarehouseSlots = drivers.reduce((s,d) => s + d.usedSlots, 0);
  const warehouseFull      = usedWarehouseSlots >= WAREHOUSE_MAX;
  const sorted   = [...orders].sort((a,b) => PRIORITY[a.priority].order - PRIORITY[b.priority].order);
  const filtered = filterP === "ALL" ? sorted : sorted.filter(o => o.priority === filterP);
  const routeOrders = orders.filter(o => !o.done && o.assigned);
  const pending = orders.filter(o => !o.done && !o.assigned).length;
  const inRoute = orders.filter(o => !o.done && o.assigned).length;
  const done    = orders.filter(o => o.done).length;

  function assignOrder(orderId, driverId) {
    const o = orders.find(x => x.id === orderId);
    const d = drivers.find(x => x.id === driverId);
    const slots = SIZE[o.size].slots;
    if (d.usedSlots + slots > d.maxSlots)          { showToast(`⚠️ ${d.name} sin capacidad`, "#ef4444"); return; }
    if (usedWarehouseSlots + slots > WAREHOUSE_MAX) { showToast(`⚠️ Salida completa (${WAREHOUSE_MAX} slots máx)`, "#ef4444"); return; }
    setOrders(prev => prev.map(x => x.id === orderId ? { ...x, assigned:driverId } : x));
    setDrivers(prev => prev.map(x => x.id === driverId ? { ...x, usedSlots:x.usedSlots+slots, orders:[...x.orders,orderId] } : x));
    showToast(`✅ ${o.store} → ${d.name}`);
    setShowModal(false); setSelOrder(null);
  }

  function completeOrder(orderId) {
    const o = orders.find(x => x.id === orderId);
    if (!o?.assigned) return;
    const slots = SIZE[o.size].slots;
    const pay   = getPay(o.km, o.size);
    const pts   = getPts(o.priority, o.size);
    const d     = drivers.find(x => x.id === o.assigned);
    setOrders(prev => prev.map(x => x.id === orderId ? { ...x, done:true } : x));
    setDrivers(prev => prev.map(x => x.id === o.assigned ? {
      ...x, usedSlots:x.usedSlots-slots, orders:x.orders.filter(id => id!==orderId),
      pts:x.pts+pts, deliveries:x.deliveries+1, streak:x.streak+1,
      earningsToday:x.earningsToday+pay, earningsWeek:x.earningsWeek+pay,
    } : x));
    if (pts > 0) {
      setAnimPts(prev => ({ ...prev, [o.assigned]:pts }));
      setTimeout(() => setAnimPts(prev => { const n={...prev}; delete n[o.assigned]; return n; }), 1400);
    }
    showToast(`🎉 ${pts>0?`+${pts}pts · `:""}+S/${pay} para ${d?.name}`, PRIORITY[o.priority].color);
  }

  function unassign(orderId) {
    const o = orders.find(x => x.id === orderId);
    if (!o?.assigned) return;
    setOrders(prev => prev.map(x => x.id === orderId ? { ...x, assigned:null } : x));
    setDrivers(prev => prev.map(x => x.id === o.assigned ? { ...x, usedSlots:x.usedSlots-SIZE[o.size].slots, orders:x.orders.filter(id => id!==orderId) } : x));
  }

  function addOrder(data) {
    const id = `P${String(orders.length+1).padStart(3,"0")}`;
    setOrders(prev => [...prev, { ...data, id, assigned:null, done:false }]);
    showToast(`📦 Pedido creado: ${data.store}`);
    setAddOpen(false);
  }

  // ── UI helpers ────────────────────────────────────────────────────────────
  const PBadge = ({ p, sm }) => (
    <span style={{ background:PRIORITY[p].bg, color:PRIORITY[p].color, border:`1px solid ${PRIORITY[p].color}44`, borderRadius:4, padding:sm?"2px 7px":"3px 10px", fontSize:sm?10:11, fontWeight:700, letterSpacing:.8 }}>
      {PRIORITY[p].icon} {PRIORITY[p].short}
    </span>
  );
  const PayBadge = ({ km, size }) => {
    const tier = getTier(km);
    return (
      <span style={{ background:`${tier.color}18`, color:tier.color, border:`1px solid ${tier.color}44`, borderRadius:4, padding:"2px 8px", fontSize:10, fontWeight:700 }}>
        {km}km · <b>S/{getPay(km,size)}</b>{SIZE[size].slots>1&&<span style={{ fontSize:9, opacity:.7 }}> ×2</span>}
      </span>
    );
  };
  const PtsBadge = ({ priority, size }) => {
    const pts = getPts(priority, size);
    const col = pts>=4?"#f59e0b":pts>=2?"#f97316":pts>=1?"#60a5fa":"#a8895a44";
    return (
      <span style={{ background:`${col}22`, color:col, border:`1px solid ${col}44`, borderRadius:4, padding:"2px 8px", fontSize:10, fontWeight:700 }}>
        {pts} pts
      </span>
    );
  };
  const CapBar = ({ driver }) => {
    const pct = (driver.usedSlots / driver.maxSlots) * 100;
    const col = pct>=100?"#ef4444":pct>=50?"#f97316":"#22c55e";
    return (
      <div style={{ marginTop:8 }}>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:"#a8895a", marginBottom:3 }}>
          <span>SLOTS</span><span style={{ color:col }}>{driver.usedSlots}/{driver.maxSlots}</span>
        </div>
        <div style={{ height:5, background:"#0e0a04", borderRadius:3, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${pct}%`, background:col, borderRadius:3, transition:"width .4s" }}/>
        </div>
      </div>
    );
  };
  const WBar = () => {
    const pct = (usedWarehouseSlots / WAREHOUSE_MAX) * 100;
    const col = pct>=100?"#ef4444":pct>=75?"#f97316":pct>=50?"#f59e0b":"#22c55e";
    return (
      <div style={{ background:"#1a1208", border:`1px solid ${col}44`, borderRadius:10, padding:"12px 16px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
          <div>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:13, letterSpacing:2, color:"#a8895a" }}>CAPACIDAD DE SALIDA</div>
            <div style={{ fontSize:10, color:"#a8895a55" }}>Máx {WAREHOUSE_MAX} slots · Grande=2 · Mediano=1</div>
          </div>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28, color:col, lineHeight:1 }}>{usedWarehouseSlots}<span style={{ fontSize:13, color:"#a8895a" }}>/{WAREHOUSE_MAX}</span></div>
        </div>
        <div style={{ display:"flex", gap:4 }}>
          {Array.from({length:WAREHOUSE_MAX}).map((_,i) => (
            <div key={i} style={{ flex:1, height:9, borderRadius:3, background:i<usedWarehouseSlots?col:"#2a1f10", transition:"background .3s" }}/>
          ))}
        </div>
        {warehouseFull && <div style={{ marginTop:7, fontSize:11, color:"#ef4444", fontWeight:700 }}>⛔ SALIDA COMPLETA</div>}
      </div>
    );
  };

  // ── Add order form ────────────────────────────────────────────────────────
  function AddForm() {
    const [f, setF] = useState({ store:"", zone:"", address:"", notes:"", priority:"ROTACION", size:"MEDIANO", panes:"", km:"", eta:"", products:[] });
    const set  = k => e => setF(p => ({...p,[k]:e.target.value}));
    const kmVal  = parseFloat(f.km);
    const valid  = f.store && f.km && f.panes && kmVal <= MAX_KM;
    const overKm = f.km && kmVal > MAX_KM;
    return (
      <div style={{ background:"#1a1208", border:"1px solid #f59e0b44", borderRadius:14, padding:22, marginBottom:16 }}>
        <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, letterSpacing:2, color:"#f59e0b", marginBottom:14 }}>+ NUEVO PEDIDO</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
          <div style={{ gridColumn:2 }}>
            <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>TIENDA *</div>
            <input value={f.store} onChange={set("store")} placeholder="Minimarket Don Carlos" style={{ width:"100%", background:"#0e0a04", border:"1px solid #2a1f10", borderRadius:7, padding:"8px 11px", color:"#fef3c7", fontSize:13 }}/>
          </div>
          {[{k:"zone",l:"ZONA",ph:"Yanahuara"},{k:"address",l:"DIRECCIÓN",ph:"Av. Ejército 245"}].map(({k,l,ph})=>(
            <div key={k}>
              <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>{l}</div>
              <input value={f[k]} onChange={set(k)} placeholder={ph} style={{ width:"100%", background:"#0e0a04", border:"1px solid #2a1f10", borderRadius:7, padding:"8px 11px", color:"#fef3c7", fontSize:13 }}/>
            </div>
          ))}
          <div>
            <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>PRIORIDAD</div>
            <select value={f.priority} onChange={set("priority")} style={{ width:"100%", background:"#0e0a04", border:"1px solid #2a1f10", borderRadius:7, padding:"8px 11px", color:PRIORITY[f.priority].color, fontSize:13 }}>
              {Object.entries(PRIORITY).map(([k,v])=><option key={k} value={k}>{v.icon} {v.label}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>TAMAÑO</div>
            <select value={f.size} onChange={set("size")} style={{ width:"100%", background:"#0e0a04", border:"1px solid #2a1f10", borderRadius:7, padding:"8px 11px", color:"#fef3c7", fontSize:13 }}>
              {Object.entries(SIZE).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>PANES APROX.</div>
            <input type="number" value={f.panes} onChange={set("panes")} placeholder="30" style={{ width:"100%", background:"#0e0a04", border:"1px solid #2a1f10", borderRadius:7, padding:"8px 11px", color:"#fef3c7", fontSize:13 }}/>
          </div>
          <div>
            <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>KM * (máx {MAX_KM})</div>
            <input type="number" step="0.1" value={f.km} onChange={set("km")} placeholder="2.5" style={{ width:"100%", background:"#0e0a04", border:`1px solid ${overKm?"#ef4444":"#2a1f10"}`, borderRadius:7, padding:"8px 11px", color:overKm?"#ef4444":"#fef3c7", fontSize:13 }}/>
            {overKm && <div style={{ fontSize:10, color:"#ef4444", marginTop:3 }}>⚠️ Demasiado lejos para bicicleta</div>}
          </div>
          <div>
            <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>HORA EST.</div>
            <input type="time" value={f.eta} onChange={set("eta")} style={{ width:"100%", background:"#0e0a04", border:"1px solid #2a1f10", borderRadius:7, padding:"8px 11px", color:"#fef3c7", fontSize:13 }}/>
          </div>
          <div>
            <div style={{ fontSize:10, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>NOTAS</div>
            <input value={f.notes} onChange={set("notes")} placeholder="Observaciones..." style={{ width:"100%", background:"#0e0a04", border:"1px solid #2a1f10", borderRadius:7, padding:"8px 11px", color:"#fef3c7", fontSize:13 }}/>
          </div>
        </div>
        <div style={{ marginBottom:12 }}>
          <ProductPicker selected={f.products} onChange={prods => setF(p => ({...p,products:prods}))}/>
        </div>
        {f.km && !overKm && (
          <div style={{ display:"flex", gap:20, padding:"10px 14px", background:"#0e0a04", borderRadius:8, marginBottom:12, alignItems:"center" }}>
            <div>
              <div style={{ fontSize:9, color:"#a8895a", letterSpacing:1, marginBottom:1 }}>PAGO EST.</div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:"#22c55e", lineHeight:1 }}>S/{getPay(kmVal,f.size)}</div>
            </div>
            <div>
              <div style={{ fontSize:9, color:"#a8895a", letterSpacing:1, marginBottom:1 }}>PUNTOS</div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:getPts(f.priority,f.size)>0?"#f59e0b":"#a8895a", lineHeight:1 }}>{getPts(f.priority,f.size)}</div>
            </div>
            <div>
              <div style={{ fontSize:9, color:"#a8895a", letterSpacing:1, marginBottom:1 }}>ZONA</div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:16, color:getTier(kmVal).color }}>{getTier(kmVal).label.toUpperCase()}</div>
            </div>
          </div>
        )}
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={() => valid && addOrder({...f,km:kmVal,panes:parseInt(f.panes)})} style={{ padding:"9px 22px", background:valid?"#f59e0b22":"transparent", border:`1px solid ${valid?"#f59e0b":"#2a1f10"}`, color:valid?"#f59e0b":"#a8895a", borderRadius:8, cursor:valid?"pointer":"not-allowed", fontSize:13, fontWeight:700 }}>CREAR PEDIDO</button>
          <button onClick={() => setAddOpen(false)} style={{ padding:"9px 16px", background:"transparent", border:"1px solid #2a1f10", color:"#a8895a", borderRadius:8, cursor:"pointer", fontSize:13 }}>Cancelar</button>
        </div>
      </div>
    );
  }

  // ── Assign modal ──────────────────────────────────────────────────────────
  function AssignModal() {
    if (!selOrder) return null;
    const slots = SIZE[selOrder.size].slots;
    const pay   = getPay(selOrder.km, selOrder.size);
    const pts   = getPts(selOrder.priority, selOrder.size);
    const tier  = getTier(selOrder.km);
    return (
      <div style={{ position:"fixed", inset:0, background:"#000000cc", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
        <div style={{ background:"#1a1208", border:"1px solid #f59e0b44", borderRadius:16, padding:24, width:"100%", maxWidth:400, animation:"slideIn .25s ease", maxHeight:"90vh", overflowY:"auto" }}>
          <div style={{ fontSize:11, color:"#a8895a", letterSpacing:1, marginBottom:4 }}>ASIGNAR PEDIDO</div>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, color:"#fef3c7", marginBottom:8 }}>{selOrder.store}</div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
            <PBadge p={selOrder.priority} sm/><PayBadge km={selOrder.km} size={selOrder.size}/><PtsBadge priority={selOrder.priority} size={selOrder.size}/>
          </div>
          {selOrder.products?.length > 0 && (
            <div style={{ background:"#0e0a04", borderRadius:8, padding:"10px 12px", marginBottom:12 }}>
              <div style={{ fontSize:10, color:"#a8895a", letterSpacing:.8, marginBottom:6 }}>PRODUCTOS</div>
              <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                {selOrder.products.map(pid => <ProductChip key={pid} productId={pid} small/>)}
              </div>
            </div>
          )}
          <div style={{ marginBottom:12, padding:"9px 12px", background:"#0e0a04", borderRadius:8 }}>
            <div style={{ fontSize:10, color:"#a8895a", marginBottom:4 }}>SLOTS TRAS ASIGNAR</div>
            <div style={{ display:"flex", gap:4 }}>
              {Array.from({length:WAREHOUSE_MAX}).map((_,i)=>(
                <div key={i} style={{ flex:1, height:8, borderRadius:2, background:i<usedWarehouseSlots?"#ef4444":i<usedWarehouseSlots+slots?"#f59e0b":"#2a1f10" }}/>
              ))}
            </div>
          </div>
          <div style={{ background:"#0e0a04", borderRadius:8, padding:"10px 14px", marginBottom:14, display:"flex", justifyContent:"space-between" }}>
            <div>
              <div style={{ fontSize:9, color:"#a8895a", marginBottom:1 }}>PAGO</div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:"#22c55e" }}>S/{pay}</div>
              <div style={{ fontSize:10, color:"#a8895a" }}>S/{tier.baseRate}×{slots}sl</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:9, color:"#a8895a", marginBottom:1 }}>PUNTOS</div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:pts>0?PRIORITY[selOrder.priority].color:"#a8895a" }}>{pts}</div>
            </div>
          </div>
          {drivers.map(d => {
            const canD=d.usedSlots+slots<=d.maxSlots, canW=usedWarehouseSlots+slots<=WAREHOUSE_MAX, ok=canD&&canW;
            return (
              <div key={d.id} onClick={() => ok && assignOrder(selOrder.id, d.id)} style={{ padding:"12px 15px", borderRadius:10, marginBottom:8, background:ok?"#2a1f10":"#1a1208", border:`1px solid ${ok?"#f59e0b44":"#2a1f10"}`, cursor:ok?"pointer":"not-allowed", opacity:ok?1:.5 }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, color:"#fef3c7" }}>{d.name} 🚲</div>
                    <div style={{ fontSize:11, color:getBadge(d.pts).color }}>{getBadge(d.pts).label}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:12, color:canD?"#22c55e":"#ef4444" }}>{canD?`${d.maxSlots-d.usedSlots} libres`:"Sin cap."}</div>
                    <div style={{ fontSize:11, color:"#f59e0b" }}>+S/{pay}{pts>0?` · +${pts}pts`:""}</div>
                  </div>
                </div>
              </div>
            );
          })}
          <button onClick={() => { setShowModal(false); setSelOrder(null); }} style={{ width:"100%", padding:"9px", background:"transparent", border:"1px solid #2a1f10", color:"#a8895a", borderRadius:8, cursor:"pointer", marginTop:4, fontSize:13 }}>Cancelar</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", background:"#0e0a04", minHeight:"100vh", color:"#fef3c7", maxWidth:960, margin:"0 auto", paddingBottom:40 }}>
      {toast && (
        <div style={{ position:"fixed", top:20, left:"50%", transform:"translateX(-50%)", background:"#1a1208", border:`1px solid ${toast.color}`, color:toast.color, padding:"10px 22px", borderRadius:8, zIndex:9999, fontSize:13, fontWeight:600, animation:"slideIn .3s ease", boxShadow:`0 0 20px ${toast.color}44`, whiteSpace:"nowrap" }}>
          {toast.msg}
        </div>
      )}
      {showModal && <AssignModal/>}

      {/* HEADER */}
      <div style={{ background:"linear-gradient(180deg,#1a0f04 0%,#0e0a04 100%)", padding:"20px 20px 0", borderBottom:"1px solid #2a1f10" }}>
        <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:16 }}>
          <div>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:34, letterSpacing:4, color:"#f59e0b", lineHeight:1 }}>GORGOJO</div>
            <div style={{ fontSize:10, color:"#a8895a", letterSpacing:2 }}>LOGÍSTICA · PANADERÍA ARTESANAL · AREQUIPA</div>
          </div>
          <div style={{ display:"flex", gap:14, paddingBottom:4 }}>
            {[{l:"PEND.",v:pending,c:"#ef4444"},{l:"RUTA",v:inRoute,c:"#f97316"},{l:"OK",v:done,c:"#22c55e"}].map(s=>(
              <div key={s.l} style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:s.c, lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:9, color:"#a8895a", letterSpacing:1 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", overflowX:"auto" }}>
          {[{id:"pedidos",l:"📦 PEDIDOS"},{id:"rutas",l:"🗺️ RUTAS"},{id:"drivers",l:"🚲 DRIVERS"},{id:"ranking",l:"🏆 RANKING"},{id:"productos",l:"🍞 CATÁLOGO"},{id:"tarifas",l:"💰 TARIFAS"}].map(t=>(
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding:"10px 14px", background:"transparent", border:"none", borderBottom:tab===t.id?"2px solid #f59e0b":"2px solid transparent", color:tab===t.id?"#f59e0b":"#a8895a", fontWeight:700, fontSize:11, letterSpacing:1, cursor:"pointer", whiteSpace:"nowrap" }}>
              {t.l}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding:"18px 20px" }}>

        {tab==="pedidos" && (
          <div className="fadein">
            <WBar/>
            <div style={{ height:12 }}/>
            {addOpen ? <AddForm/> : (
              <button onClick={() => setAddOpen(true)} style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 18px", background:"#f59e0b11", border:"1px dashed #f59e0b66", color:"#f59e0b", borderRadius:9, cursor:"pointer", fontSize:12, fontWeight:700, marginBottom:14 }}>
                + AGREGAR PEDIDO
              </button>
            )}
            {routeOrders.length>0 && (
              <div style={{ background:"#1a1208", border:"1px solid #22c55e33", borderRadius:10, padding:"10px 16px", marginBottom:14, display:"flex", gap:20, alignItems:"center", flexWrap:"wrap" }}>
                <div style={{ fontSize:11, color:"#a8895a" }}>RUTA ACTIVA</div>
                <div><span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, color:"#22c55e" }}>S/{routeOrders.reduce((s,o)=>s+getPay(o.km,o.size),0)}</span><span style={{ fontSize:10, color:"#a8895a", marginLeft:4 }}>pago</span></div>
                <div><span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, color:"#60a5fa" }}>{routeOrders.reduce((s,o)=>s+o.km,0).toFixed(1)}</span><span style={{ fontSize:10, color:"#a8895a", marginLeft:4 }}>km</span></div>
                <div><span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, color:"#f59e0b" }}>{routeOrders.reduce((s,o)=>s+getPts(o.priority,o.size),0)}</span><span style={{ fontSize:10, color:"#a8895a", marginLeft:4 }}>pts posibles</span></div>
              </div>
            )}
            <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
              {[["ALL","TODOS","#a8895a"],...Object.entries(PRIORITY).map(([k,v])=>[k,v.short,v.color])].map(([k,l,c])=>(
                <button key={k} onClick={() => setFilterP(k)} style={{ padding:"5px 13px", borderRadius:20, border:`1px solid ${filterP===k?c:"#2a1f10"}`, background:filterP===k?`${c}22`:"transparent", color:filterP===k?c:"#a8895a", fontSize:11, fontWeight:700, cursor:"pointer" }}>{l}</button>
              ))}
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
              {filtered.map((o,i) => {
                const p=PRIORITY[o.priority], drv=drivers.find(d=>d.id===o.assigned);
                return (
                  <div key={o.id} className="fadein" style={{ background:o.done?"#111008":"#1a1208", border:`1px solid ${o.done?"#1a1208":p.color+"44"}`, borderLeft:`3px solid ${o.done?"#2a1f10":p.color}`, borderRadius:10, padding:"12px 14px", opacity:o.done?.45:1, animationDelay:`${i*.04}s` }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8 }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", gap:6, alignItems:"center", flexWrap:"wrap", marginBottom:5 }}>
                          <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:16, color:o.done?"#a8895a":"#fef3c7", letterSpacing:1 }}>{o.store}</span>
                          <PBadge p={o.priority} sm/>
                          <PayBadge km={o.km} size={o.size}/>
                          <PtsBadge priority={o.priority} size={o.size}/>
                          {o.done && <span style={{ fontSize:10, color:"#22c55e", background:"#0a1f0a", padding:"2px 7px", borderRadius:4 }}>✓</span>}
                        </div>
                        {o.products?.length>0 && (
                          <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:5 }}>
                            {o.products.map(pid=><ProductChip key={pid} productId={pid} small/>)}
                          </div>
                        )}
                        <div style={{ display:"flex", gap:10, fontSize:11, color:"#a8895a", flexWrap:"wrap" }}>
                          <span>📍 {o.address}</span><span>🏘️ {o.zone}</span><span>⏰ {o.eta}</span>
                          {o.notes&&<span style={{ color:"#f59e0b88" }}>💬 {o.notes}</span>}
                        </div>
                      </div>
                      <div style={{ display:"flex", flexDirection:"column", gap:5, alignItems:"flex-end", flexShrink:0 }}>
                        {!o.done && (!o.assigned
                          ? <button onClick={() => { setSelOrder(o); setShowModal(true); }} disabled={warehouseFull} style={{ padding:"7px 12px", background:warehouseFull?"#1a1208":"#f59e0b22", border:`1px solid ${warehouseFull?"#2a1f10":"#f59e0b"}`, color:warehouseFull?"#a8895a":"#f59e0b", borderRadius:7, cursor:warehouseFull?"not-allowed":"pointer", fontSize:12, fontWeight:700, whiteSpace:"nowrap" }}>
                              {warehouseFull?"LLENO":"+ ASIGNAR"}
                            </button>
                          : <div style={{ display:"flex", gap:5, alignItems:"center" }}>
                              <span style={{ fontSize:11, color:"#22c55e", background:"#0a1f0a", padding:"4px 8px", borderRadius:6, whiteSpace:"nowrap" }}>🚲 {drv?.name}</span>
                              <button onClick={() => completeOrder(o.id)} style={{ padding:"6px 10px", background:"#22c55e22", border:"1px solid #22c55e", color:"#22c55e", borderRadius:7, cursor:"pointer", fontSize:12, fontWeight:700 }}>✓</button>
                              <button onClick={() => unassign(o.id)} style={{ padding:"6px 8px", background:"transparent", border:"1px solid #ef444444", color:"#ef4444", borderRadius:7, cursor:"pointer", fontSize:12 }}>✕</button>
                            </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {filtered.length===0 && <div style={{ textAlign:"center", padding:60, color:"#a8895a" }}><div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, letterSpacing:2 }}>✓ TODOS ATENDIDOS</div></div>}
            </div>
          </div>
        )}

        {tab==="rutas" && (
          <div className="fadein">
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:24, letterSpacing:3, color:"#f59e0b", marginBottom:14 }}>RUTAS ACTIVAS</div>
            <WBar/><div style={{ height:14 }}/>
            {drivers.map(d => {
              const dOrd=orders.filter(o=>o.assigned===d.id&&!o.done).sort((a,b)=>PRIORITY[a.priority].order-PRIORITY[b.priority].order);
              const totalPay=dOrd.reduce((s,o)=>s+getPay(o.km,o.size),0);
              const totalKm=dOrd.reduce((s,o)=>s+o.km,0);
              const totalPts=dOrd.reduce((s,o)=>s+getPts(o.priority,o.size),0);
              const estMins=Math.round(totalKm*6+dOrd.length*8);
              return (
                <div key={d.id} style={{ background:"#1a1208", border:"1px solid #2a1f10", borderRadius:14, padding:18, marginBottom:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, letterSpacing:2, color:"#fef3c7" }}>{d.name} 🚲</div>
                      <CapBar driver={d}/>
                    </div>
                    <div style={{ display:"flex", gap:12, marginLeft:16 }}>
                      {[{l:"S/",v:totalPay,c:"#22c55e"},{l:"km",v:totalKm.toFixed(1),c:"#60a5fa"},{l:"~min",v:estMins,c:"#f97316"},{l:"pts",v:totalPts,c:"#f59e0b"}].map(s=>(
                        <div key={s.l} style={{ textAlign:"center" }}>
                          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, color:s.c, lineHeight:1 }}>{s.v}</div>
                          <div style={{ fontSize:9, color:"#a8895a" }}>{s.l}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {dOrd.length===0
                    ? <div style={{ textAlign:"center", padding:"14px 0", color:"#2a1f10", fontSize:13 }}>Sin pedidos asignados</div>
                    : dOrd.map(o=>(
                        <div key={o.id} style={{ padding:"10px 12px", background:"#0e0a04", borderRadius:8, marginBottom:6, borderLeft:`3px solid ${PRIORITY[o.priority].color}` }}>
                          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:o.products?.length>0?6:0 }}>
                            <div>
                              <div style={{ fontSize:13, color:"#fef3c7", fontWeight:500, marginBottom:4 }}>{o.store} — {o.zone}</div>
                              <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                                <PBadge p={o.priority} sm/><PayBadge km={o.km} size={o.size}/><PtsBadge priority={o.priority} size={o.size}/>
                              </div>
                            </div>
                          </div>
                          {o.products?.length>0 && (
                            <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginTop:6 }}>
                              {o.products.map(pid=><ProductChip key={pid} productId={pid} small/>)}
                            </div>
                          )}
                        </div>
                      ))
                  }
                </div>
              );
            })}
          </div>
        )}

        {tab==="drivers" && (
          <div className="fadein" style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:16 }}>
            {drivers.map(d => {
              const badge=getBadge(d.pts), dOrd=orders.filter(o=>o.assigned===d.id&&!o.done), next=BADGES.find(t=>t.min>d.pts);
              return (
                <div key={d.id} style={{ background:"#1a1208", border:"1px solid #2a1f10", borderRadius:14, padding:18, position:"relative", overflow:"hidden" }}>
                  {animPts[d.id] && <div className="pf">+{animPts[d.id]}</div>}
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                    <div>
                      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, letterSpacing:2, color:"#fef3c7" }}>{d.name}</div>
                      <div style={{ fontSize:12, color:badge.color, fontWeight:700 }}>{badge.label}</div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:32, color:"#f59e0b", lineHeight:1 }}>{d.pts}</div>
                      <div style={{ fontSize:9, color:"#a8895a" }}>PUNTOS</div>
                    </div>
                  </div>
                  <CapBar driver={d}/>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:6, margin:"12px 0" }}>
                    {[{l:"ENTREGAS",v:d.deliveries,c:"#60a5fa"},{l:"RACHA",v:`${d.streak}🔥`,c:"#f97316"},{l:"HOY S/",v:d.earningsToday,c:"#22c55e"},{l:"SEM S/",v:d.earningsWeek,c:"#f59e0b"}].map(s=>(
                      <div key={s.l} style={{ background:"#0e0a04", borderRadius:6, padding:"6px 4px", textAlign:"center" }}>
                        <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:16, color:s.c }}>{s.v}</div>
                        <div style={{ fontSize:8, color:"#a8895a", letterSpacing:.5 }}>{s.l}</div>
                      </div>
                    ))}
                  </div>
                  {next && (
                    <div style={{ marginBottom:12 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:"#a8895a", marginBottom:3 }}>
                        <span>PRÓXIMO NIVEL</span><span style={{ color:"#f59e0b" }}>–{next.min-d.pts} pts</span>
                      </div>
                      <div style={{ height:4, background:"#0e0a04", borderRadius:2 }}>
                        <div style={{ height:"100%", background:"#f59e0b", borderRadius:2, width:`${Math.min(((d.pts%100)/(next.min-d.pts+d.pts%100))*100,100)}%` }}/>
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize:10, color:"#a8895a", marginBottom:5 }}>EN RUTA</div>
                  {dOrd.length===0 ? <div style={{ fontSize:12, color:"#2a1f10" }}>Sin pedidos</div>
                    : dOrd.map(o=>(
                        <div key={o.id} style={{ padding:"6px 9px", background:"#0e0a04", borderRadius:6, marginBottom:4, borderLeft:`2px solid ${PRIORITY[o.priority].color}` }}>
                          <div style={{ fontSize:12, color:"#fef3c7", marginBottom:3 }}>{o.store}</div>
                          {o.products?.length>0 && <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>{o.products.map(pid=><ProductChip key={pid} productId={pid} small/>)}</div>}
                        </div>
                      ))
                  }
                </div>
              );
            })}
          </div>
        )}

        {tab==="ranking" && (
          <div className="fadein">
            <div style={{ textAlign:"center", marginBottom:22 }}>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, letterSpacing:4, color:"#f59e0b" }}>TABLA DE HONOR</div>
              <div style={{ fontSize:11, color:"#a8895a", letterSpacing:2 }}>GORGOJO BICIDRIVER LEAGUE</div>
            </div>
            {[...drivers].sort((a,b)=>b.pts-a.pts).map((d,i)=>{
              const badge=getBadge(d.pts);
              return (
                <div key={d.id} className="fadein" style={{ background:"#1a1208", border:`1px solid ${i===0?"#f59e0b66":"#2a1f10"}`, borderRadius:14, padding:"16px 20px", marginBottom:12, display:"flex", alignItems:"center", gap:14, animationDelay:`${i*.1}s` }}>
                  <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:40, color:i===0?"#f59e0b":"#a8895a44", lineHeight:1, minWidth:36 }}>{["🥇","🥈","🥉"][i]||`#${i+1}`}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:24, letterSpacing:2, color:"#fef3c7" }}>{d.name}</div>
                    <div style={{ fontSize:12, color:badge.color, fontWeight:700, marginBottom:4 }}>{badge.label}</div>
                    <div style={{ display:"flex", gap:12, fontSize:12, flexWrap:"wrap" }}>
                      <span style={{ color:"#f97316" }}>🔥 {d.streak}</span>
                      <span style={{ color:"#60a5fa" }}>📦 {d.deliveries}</span>
                      <span style={{ color:"#22c55e" }}>💰 S/{d.earningsWeek}</span>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:42, color:"#f59e0b", lineHeight:1 }}>{d.pts}</div>
                    <div style={{ fontSize:9, color:"#a8895a" }}>PTS</div>
                  </div>
                </div>
              );
            })}
            <div style={{ background:"#1a1208", border:"1px solid #2a1f10", borderRadius:14, padding:18, marginTop:8 }}>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:15, letterSpacing:2, color:"#f59e0b", marginBottom:12 }}>TABLA DE PUNTOS</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:6 }}>
                <div style={{ fontSize:10, color:"#a8895a" }}>CATEGORÍA</div>
                <div style={{ fontSize:10, color:"#60a5fa", textAlign:"center" }}>MEDIANO</div>
                <div style={{ fontSize:10, color:"#f59e0b", textAlign:"center" }}>GRANDE</div>
              </div>
              {Object.entries(PRIORITY).map(([k,v])=>(
                <div key={k} style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, padding:"8px 10px", background:"#0e0a04", borderRadius:8, marginBottom:6, borderLeft:`3px solid ${v.color}` }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <span>{v.icon}</span><div style={{ fontSize:11, color:v.color, fontWeight:700 }}>{v.short}</div>
                  </div>
                  <div style={{ textAlign:"center", fontFamily:"'Bebas Neue',sans-serif", fontSize:28, color:PTS_TABLE[k].MEDIANO>0?v.color:"#2a1f10" }}>{PTS_TABLE[k].MEDIANO}</div>
                  <div style={{ textAlign:"center", fontFamily:"'Bebas Neue',sans-serif", fontSize:28, color:PTS_TABLE[k].GRANDE>0?v.color:"#2a1f10" }}>{PTS_TABLE[k].GRANDE}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab==="productos" && (
          <div className="fadein">
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:24, letterSpacing:3, color:"#f59e0b", marginBottom:4 }}>CATÁLOGO GORGOJO</div>
            <div style={{ fontSize:11, color:"#a8895a", letterSpacing:1.5, marginBottom:18 }}>8 SKUs · 4 LÍNEAS · ● 400g borde · ●● 600g relleno</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))", gap:14, marginBottom:16 }}>
              {PRODUCT_LINES.map(line => {
                const lineProds=PRODUCTS.filter(p=>p.lineId===line.id);
                const totalActive=orders.filter(o=>!o.done).reduce((cnt,o)=>cnt+(o.products||[]).filter(pid=>pid.startsWith(line.id)).length,0);
                return (
                  <div key={line.id} style={{ background:"#1a1208", border:`1px solid ${line.color}44`, borderRadius:14, padding:18, position:"relative", overflow:"hidden" }}>
                    <div style={{ position:"absolute", top:0, left:0, width:4, height:"100%", background:line.color, borderRadius:"14px 0 0 14px" }}/>
                    <div style={{ paddingLeft:10 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                        <div>
                          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3 }}>
                            <div style={{ width:12, height:12, borderRadius:"50%", background:line.color }}/>
                            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, letterSpacing:2, color:"#fef3c7" }}>{line.name.toUpperCase()}</div>
                          </div>
                          <div style={{ fontSize:10, color:line.color, opacity:.8 }}>{line.colorName}</div>
                        </div>
                        {totalActive>0 && <div style={{ background:`${line.color}22`, border:`1px solid ${line.color}44`, borderRadius:20, padding:"2px 9px", fontSize:10, color:line.color, fontWeight:700 }}>{totalActive} activos</div>}
                      </div>
                      {lineProds.map(prod => {
                        const filled=prod.style==="filled";
                        const inOrders=orders.filter(o=>!o.done&&(o.products||[]).includes(prod.id));
                        return (
                          <div key={prod.id} style={{ background:"#0e0a04", borderRadius:8, padding:"9px 11px", marginBottom:7, border:`1px solid ${line.color}22` }}>
                            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:inOrders.length>0?6:0 }}>
                              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                                <div style={{ width:32, height:32, borderRadius:7, background:filled?line.color:"transparent", border:`2px solid ${line.color}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                                  <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:11, color:filled?"#fff":line.color }}>{prod.grams}</span>
                                </div>
                                <div>
                                  <div style={{ fontSize:12, color:"#fef3c7", fontWeight:500 }}>{prod.name}</div>
                                  <div style={{ fontSize:10, color:"#a8895a" }}>{filled?"600g · relleno":"400g · borde"}</div>
                                </div>
                              </div>
                              <ProductChip productId={prod.id} small/>
                            </div>
                            {inOrders.length>0 && inOrders.map(o=>(
                              <div key={o.id} style={{ display:"flex", alignItems:"center", gap:6, marginTop:4 }}>
                                <PBadge p={o.priority} sm/>
                                <span style={{ fontSize:11, color:"#a8895a" }}>{o.store}</span>
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ background:"#1a1208", border:"1px solid #2a1f10", borderRadius:12, padding:"14px 18px" }}>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:13, letterSpacing:2, color:"#f59e0b", marginBottom:10 }}>REFERENCIA RÁPIDA</div>
              <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
                {PRODUCTS.map(p=><ProductChip key={p.id} productId={p.id}/>)}
              </div>
            </div>
          </div>
        )}

        {tab==="tarifas" && (
          <div className="fadein">
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:24, letterSpacing:3, color:"#f59e0b", marginBottom:4 }}>TARIFAS</div>
            <div style={{ fontSize:11, color:"#a8895a", letterSpacing:1.5, marginBottom:18 }}>PAGO = TARIFA BASE × SLOTS · máx {MAX_KM} km</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12, marginBottom:18 }}>
              {DISTANCE_TIERS.map((tier,i)=>(
                <div key={i} style={{ background:"#1a1208", border:`1px solid ${tier.color}44`, borderRadius:12, padding:"16px 16px" }}>
                  <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:17, color:tier.color, marginBottom:3 }}>{tier.label.toUpperCase()}</div>
                  <div style={{ fontSize:11, color:"#a8895a", marginBottom:12 }}>{tier.range}</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                    <div style={{ background:"#0e0a04", borderRadius:7, padding:"8px", textAlign:"center" }}>
                      <div style={{ fontSize:9, color:"#60a5fa", marginBottom:2 }}>MED.</div>
                      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:tier.color }}>S/{tier.baseRate}</div>
                    </div>
                    <div style={{ background:"#0e0a04", borderRadius:7, padding:"8px", textAlign:"center" }}>
                      <div style={{ fontSize:9, color:"#f59e0b", marginBottom:2 }}>GRANDE</div>
                      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:tier.color }}>S/{tier.baseRate*2}</div>
                      <div style={{ fontSize:9, color:"#a8895a" }}>×2</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background:"#1a1208", border:"1px solid #2a1f10", borderRadius:14, padding:18 }}>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:14, letterSpacing:2, color:"#f59e0b", marginBottom:12 }}>TABLA JORNADA</div>
              {orders.map(o=>{
                const tier=getTier(o.km),pay=getPay(o.km,o.size),pts=getPts(o.priority,o.size),drv=drivers.find(d=>d.id===o.assigned);
                return (
                  <div key={o.id} style={{ padding:"8px 10px", background:"#0e0a04", borderRadius:7, marginBottom:5, opacity:o.done?.45:1, display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:12, color:"#fef3c7", fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{o.store}</div>
                      <div style={{ fontSize:10, color:"#a8895a" }}>{o.zone} · {o.size} · {o.km}km</div>
                    </div>
                    <div style={{ display:"flex", gap:8, alignItems:"center", flexShrink:0 }}>
                      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, color:tier.color }}>S/{pay}</div>
                      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, color:pts>0?PRIORITY[o.priority].color:"#2a1f10" }}>{pts}pt</div>
                      <div style={{ fontSize:11, color:o.done?"#22c55e":o.assigned?"#f97316":"#a8895a" }}>{o.done?"✓":o.assigned?`🚲 ${drv?.name}`:"·"}</div>
                    </div>
                  </div>
                );
              })}
              <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 10px", borderTop:"1px solid #2a1f10", marginTop:4 }}>
                <span style={{ fontSize:12, color:"#a8895a", fontWeight:700 }}>TOTALES</span>
                <div style={{ display:"flex", gap:16 }}>
                  <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:16, color:"#22c55e" }}>S/{orders.reduce((s,o)=>s+getPay(o.km,o.size),0)}</span>
                  <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:16, color:"#f59e0b" }}>{orders.reduce((s,o)=>s+getPts(o.priority,o.size),0)} pts</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
