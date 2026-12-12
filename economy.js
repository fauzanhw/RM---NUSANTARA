export const FOOD = [
 {name:"Nasi Goreng",emoji:"🍛",price:35,cost:12,unlock:1},
 {name:"Mie Ayam",emoji:"🍜",price:30,cost:10,unlock:1},
 {name:"Bakso",emoji:"🍲",price:32,cost:11,unlock:1},
 {name:"Sate Ayam",emoji:"🍢",price:48,cost:18,unlock:2},
 {name:"Ayam Geprek",emoji:"🍗",price:55,cost:22,unlock:3},
 {name:"Rendang",emoji:"🥘",price:75,cost:30,unlock:5},
 {name:"Soto Ayam",emoji:"🍲",price:42,cost:16,unlock:4},
 {name:"Es Teh Manis",emoji:"🧋",price:15,cost:4,unlock:1},
 {name:"Es Cendol",emoji:"🥤",price:25,cost:8,unlock:4},
 {name:"Pisang Goreng",emoji:"🍌",price:22,cost:7,unlock:2}
];
export function addExp(state, amount){
 state.exp += amount;
 while(state.exp >= state.level * 100 && state.level < 1000){
   state.exp -= state.level * 100; state.level++;
   state.coins += 100 + state.level * 5;
 }
}
