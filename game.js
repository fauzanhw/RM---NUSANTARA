import {RestaurantScene} from "./js/scene.js";
import {loadLocal,saveLocal,saveCloud,loadCloud,defaultState} from "./js/save-system.js";
import {FOOD,addExp} from "./js/economy.js";
import {firebaseConfig,firebaseReady} from "./firebase-config.js";

let state=loadLocal(), db=null, auth=null, user=null, scene=null, orders=[], customerMeshes=[], toastTimer;
const $=id=>document.getElementById(id);
const money=n=>Math.floor(n).toLocaleString("id-ID");
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300);}
function log(msg){$("activity").textContent=msg;}
function persist(){
 saveLocal(state); render();
 if(db&&user) saveCloud(db,user.uid,state).catch(e=>{console.warn(e);toast("Cloud save gagal. Progres lokal tetap tersimpan.");});
}
function render(){
 $("coins").textContent=money(state.coins);$("gems").textContent=state.gems;$("level").textContent=state.level;
 $("served").textContent=state.served;$("rep").textContent="⭐ "+state.reputation.toFixed(1);
 $("tables").textContent=state.tables;$("earned").textContent=money(state.earned);$("dayLabel").textContent="Hari "+state.day;
 $("orders").innerHTML=orders.length?orders.map((o,i)=>`<div class="order"><span>${o.emoji} ${o.food}<small style="display:block;color:#aab9a9">Meja ${o.table+1} • ${o.price} koin</small></span><button data-serve="${i}">Antarkan</button></div>`).join(""):'<div class="empty">Belum ada pesanan. Pelanggan akan datang sebentar lagi.</div>';
 $("orders").querySelectorAll("[data-serve]").forEach(b=>b.onclick=()=>serveOrder(Number(b.dataset.serve)));
}
function addOrder(){
 if(orders.length>=state.tables+1)return;
 const choices=FOOD.filter(f=>state.level>=f.unlock && (state.menuUnlocked.includes(f.name)||state.boughtFoods.includes(f.name)));
 const food=choices[Math.floor(Math.random()*choices.length)]||FOOD[0];
 orders.push({food:food.name,emoji:food.emoji,price:food.price,table:orders.length%state.tables});
 if(scene) customerMeshes.push(scene.addCustomer(customerMeshes.length));
 render();log("Pelanggan baru memesan "+food.name+".");toast("Pesanan baru: "+food.name);
}
function serveOrder(i){
 const o=orders[i];if(!o)return;
 orders.splice(i,1);state.coins+=o.price;state.earned+=o.price;state.served++;state.reputation=Math.min(5,state.reputation+.03);addExp(state,25);
 persist();log("Pesanan "+o.food+" berhasil diantarkan. +"+o.price+" koin.");toast("Pesanan selesai! +"+o.price+" koin");
}
function cook(){
 const f=FOOD.find(x=>x.name===state.selectedFood)||FOOD[0];
 if(state.coins<f.cost){toast("Koin tidak cukup untuk membeli bahan.");return;}
 state.coins-=f.cost;state.coins+=f.price;state.earned+=f.price;addExp(state,12);
 persist();log("Kamu memasak "+f.name+". Untung "+(f.price-f.cost)+" koin.");toast("Berhasil memasak "+f.name+"!");
}
function openModal(title,html){$("modalTitle").textContent=title;$("modalBody").innerHTML=html;$("modal").showModal();}
function shop(){
 openModal("Toko Rumah Makan",`
  <p class="muted">Belanja menu baru dan perlengkapan restoran.</p>
  ${FOOD.filter(f=>!state.menuUnlocked.includes(f.name)&&!state.boughtFoods.includes(f.name)).map(f=>`<div class="modal-option"><span>${f.emoji} <b>${f.name}</b><small style="display:block;color:#aab9a9">Harga jual ${f.price} • Buka level ${f.unlock}</small></span><button data-food="${f.name}" data-cost="${Math.max(100,f.unlock*90)}">🪙 ${Math.max(100,f.unlock*90)}</button></div>`).join("")||"<p>Semua menu sudah terbuka!</p>"}
 `);
 $("modalBody").querySelectorAll("[data-food]").forEach(b=>b.onclick=()=>{
  const cost=Number(b.dataset.cost),name=b.dataset.food;
  if(state.coins<cost){toast("Koin tidak cukup!");return;}
  state.coins-=cost;state.boughtFoods.push(name);persist();shop();toast(name+" berhasil dibuka!");
 });
}
function buildMenu(){
 openModal("Bangun Restoran",`
 <p class="muted">Bangun fasilitas baru untuk meningkatkan kapasitas restoran.</p>
 <div class="modal-option"><span>🪑 Meja pelanggan tambahan</span><button id="modalTable">🪙 250</button></div>
 <div class="modal-option"><span>🌿 Dekorasi tanaman</span><button id="modalPlant">🪙 150</button></div>
 <div class="modal-option"><span>🏮 Lampion restoran</span><button id="modalLamp">🪙 200</button></div>`);
 $("modalTable").onclick=()=>buyTable();$("modalPlant").onclick=()=>buyDecor(150);$("modalLamp").onclick=()=>buyDecor(200);
}
function buyTable(){
 if(state.coins<250){toast("Koin tidak cukup!");return;}
 state.coins-=250;state.tables++;scene?.addTableVisual();persist();toast("Meja baru berhasil dibeli!");
}
function buyDecor(cost=400){
 if(state.coins<cost){toast("Koin tidak cukup!");return;}
 state.coins-=cost;state.decorLevel++;state.reputation=Math.min(5,state.reputation+.2);persist();toast("Restoran makin cantik!");log("Dekorasi restoran ditingkatkan.");
}
function buyUpgrade(type,cost){
 if(state.coins<cost){toast("Koin tidak cukup!");return;}
 state.coins-=cost;
 if(type==="kitchen"){state.kitchenLevel++;toast("Dapur berhasil di-upgrade!");}
 if(type==="expand"){state.expanded=true;scene?.setExpanded(true);toast("Restoran berhasil diperluas!");}
 persist();
}
function renderFoods(){
 $("menuList").innerHTML=FOOD.filter(f=>state.level>=f.unlock&&(state.menuUnlocked.includes(f.name)||state.boughtFoods.includes(f.name))).map(f=>`<div class="food"><span class="emoji">${f.emoji}</span><div><b>${f.name}</b><small>Jual ${f.price} • Modal ${f.cost}</small></div><button data-pick="${f.name}">${state.selectedFood===f.name?"Dipilih":"Pilih"}</button></div>`).join("");
 $("menuList").querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{state.selectedFood=b.dataset.pick;persist();renderFoods();toast("Menu dipilih: "+state.selectedFood);});
}
function tabs(){
 document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+b.dataset.tab));
  renderFoods();
 });
}
async function login(){
 if(!firebaseReady){toast("Isi firebase-config.js terlebih dahulu.");return;}
 try{
  const appMod=await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js");
  const authMod=await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js");
  const dbMod=await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js");
  const app=appMod.initializeApp(firebaseConfig);auth=authMod.getAuth(app);db=dbMod.getDatabase(app);
  const provider=new authMod.GoogleAuthProvider();
  const result=await authMod.signInWithPopup(auth,provider);user=result.user;
  const cloud=await loadCloud(db,user.uid);
  if(cloud){state={...defaultState,...cloud};saveLocal(state);}
  $("accountBtn").textContent=user.displayName?.split(" ")[0]||"Akun";
  state.username=user.displayName||"Pemilik Restoran";persist();toast("Login berhasil! Progres tersinkron.");log("Login sebagai "+state.username+".");
 }catch(e){console.error(e);toast("Login gagal: "+(e.code||e.message));}
}
function init(){
 scene=new RestaurantScene($("game"),data=>{
  if(data.kind==="table"){if(orders.length)serveOrder(0);else toast("Meja siap. Tunggu pelanggan datang.");}
  else if(data.kind==="kitchen"){cook();}
 });
 tabs();render();renderFoods();
 $("serveBtn").onclick=()=>orders.length?serveOrder(0):toast("Belum ada pesanan untuk diantarkan.");
 $("cookBtn").onclick=cook;$("buildBtn").onclick=buildMenu;$("shopBtn").onclick=shop;
 $("buyTable").onclick=buyTable;$("buyKitchen").onclick=()=>buyUpgrade("kitchen",350);
 $("buyDecor").onclick=()=>buyDecor(400);$("buyExpand").onclick=()=>buyUpgrade("expand",900);
 $("accountBtn").onclick=login;$("closeModal").onclick=()=>$("modal").close();
 $("modal").addEventListener("click",e=>{if(e.target===$("modal"))$("modal").close();});
 setTimeout(()=>$("loading").classList.add("hide"),900);
 setInterval(()=>{if(orders.length<state.tables+1)addOrder();},12000);
 setInterval(()=>{state.day++;persist();log("Hari baru dimulai. Semangat mengelola restoran!");},180000);
 // Daily reward, once per local calendar day
 const today=new Date().toISOString().slice(0,10);
 if(state.lastDaily!==today){state.lastDaily=today;state.coins+=150;persist();setTimeout(()=>toast("Bonus harian +150 koin!"),1200);}
 window.addEventListener("beforeunload",()=>saveLocal(state));
}
init();
