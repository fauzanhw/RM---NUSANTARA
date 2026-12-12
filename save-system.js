const KEY = "rumahMakanNusantara3D_v1";
export const defaultState = {
  coins: 500, gems: 10, level: 1, exp: 0, served: 0, earned: 0, reputation: 1,
  tables: 3, kitchenLevel: 1, decorLevel: 0, expanded: false, day: 1,
  selectedFood: "Nasi Goreng", menuUnlocked: ["Nasi Goreng","Mie Ayam","Bakso"],
  boughtFoods: [], lastDaily: "", username: "Pemilik Restoran"
};
export function loadLocal(){
  try { return {...defaultState, ...JSON.parse(localStorage.getItem(KEY) || "{}")}; }
  catch { return {...defaultState}; }
}
export function saveLocal(state){ localStorage.setItem(KEY, JSON.stringify(state)); }
export async function saveCloud(db, uid, state){
  if(!db || !uid) return false;
  const {ref,set} = await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js");
  await set(ref(db, `players/${uid}/restaurantSave`), state);
  return true;
}
export async function loadCloud(db, uid){
  if(!db || !uid) return null;
  const {ref,get} = await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js");
  const snap = await get(ref(db, `players/${uid}/restaurantSave`));
  return snap.exists() ? snap.val() : null;
}
