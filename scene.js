import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js";
import {OrbitControls} from "https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/controls/OrbitControls.js";

export class RestaurantScene {
 constructor(container, onObject){
  this.container=container; this.onObject=onObject; this.objects=[];
  this.scene=new THREE.Scene(); this.scene.background=new THREE.Color(0x9bc8b2); this.scene.fog=new THREE.Fog(0x9bc8b2,18,45);
  this.camera=new THREE.PerspectiveCamera(43,1,.1,100); this.camera.position.set(10,11,14);
  this.renderer=new THREE.WebGLRenderer({antialias:true, powerPreference:"high-performance"});
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); this.renderer.shadowMap.enabled=true; this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  this.renderer.outputColorSpace=THREE.SRGBColorSpace; container.appendChild(this.renderer.domElement);
  this.controls=new OrbitControls(this.camera,this.renderer.domElement); this.controls.target.set(0,1,0); this.controls.enableDamping=true; this.controls.maxPolarAngle=Math.PI/2.05; this.controls.minDistance=7; this.controls.maxDistance=24;
  this.scene.add(new THREE.HemisphereLight(0xffffff,0x52634d,2.0));
  const sun=new THREE.DirectionalLight(0xfff2d6,2.2); sun.position.set(-7,13,8); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); this.scene.add(sun);
  this.makeRestaurant(); this.raycaster=new THREE.Raycaster(); this.pointer=new THREE.Vector2();
  this.renderer.domElement.addEventListener("pointerdown",e=>this.pick(e));
  this.resize(); window.addEventListener("resize",()=>this.resize()); this.animate();
 }
 mat(color,rough=.85){return new THREE.MeshStandardMaterial({color,roughness:rough});}
 box(name,x,y,z,sx,sy,sz,color,kind=null){
  const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),this.mat(color)); m.position.set(x,y,z); m.castShadow=true;m.receiveShadow=true;m.userData={name,kind};this.scene.add(m);if(kind)this.objects.push(m);return m;
 }
 makeRestaurant(){
  this.box("Lantai",0,-.18,0,15,.35,13,0xd9c39b);
  this.box("Rumput",0,-.42,0,200,.12,200,0x6c9b68);
  // dinding belakang dan samping
  this.box("Dinding belakang",0,2,-6.25,15,4,.25,0xe9d8b7);
  this.box("Dinding kiri",-7.35,2,0,.25,4,12.5,0xf1dfbd);
  this.box("Atap",0,4.25,-1.2,15,.35,10,0x9d4935);
  // papan nama
  this.box("Papan nama",0,3.35,-6.05,5.5,.85,.18,0x244c36);
  // counter & kitchen
  this.box("Dapur",0,.55,-4.2,5.4,1.1,2.2,0x9b6742,"kitchen");
  this.box("Kompor",-.9,1.18,-4.15,1.2,.16,1.1,0x30383a,"kitchen");
  this.box("Meja persiapan",2.4,.55,-4.3,1.6,1.1,1.5,0xc38d59,"kitchen");
  // meja pelanggan
  this.tables=[];
  for(let i=0;i<3;i++){
   const x=-4.4+i*4.4,z=1.2;
   const top=this.box("Meja pelanggan",x,.95,z,2,.18,1.45,0x9a5d35,"table");
   this.box("Kaki meja",x,.43,z,.16,.9,.16,0x65412d);
   for(const dx of [-1.15,1.15]){
    this.box("Kursi",x+dx,.45,z, .75,.15,.75,0x477b54);
    this.box("Sandaran kursi",x+dx,.85,z-.27,.75,.8,.13,0x477b54);
   }
   this.tables.push(top);
  }
  // tanaman, lampu, jendela
  for(const x of [-6,6]){
   const pot=new THREE.Mesh(new THREE.CylinderGeometry(.35,.42,.55,12),this.mat(0xb65c3b));pot.position.set(x,.28,-2);this.scene.add(pot);
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,1.5,8),this.mat(0x70492e));trunk.position.set(x,1.25,-2);this.scene.add(trunk);
   const leaves=new THREE.Mesh(new THREE.SphereGeometry(.8,12,10),this.mat(0x3d8953));leaves.position.set(x,2.2,-2);leaves.castShadow=true;this.scene.add(leaves);
  }
  this.box("Jendela",4,2.1,-6.08,2.4,1.5,.08,0x82c6cf);
  // jalan masuk
  this.box("Jalan",0,-.08,7,5,.12,7,0xb6a58b);
  // decorative bulbs
  for(let x=-4;x<=4;x+=2){const bulb=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:0xffe5a0}));bulb.position.set(x,3.8,-2);this.scene.add(bulb);}
  this.addSignText();
 }
 addSignText(){
  // A small 3D sign is represented by a bright plaque for dependable rendering without external font assets.
  this.box("Logo warung",0,3.38,-5.92,2.3,.36,.05,0xf1bd58);
 }
 addCustomer(index=0){
  const group=new THREE.Group(); const colors=[0x345c88,0x9a4c45,0x74539a,0x477e5b];
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,.9,10),this.mat(colors[index%4]));body.position.y=.85;body.castShadow=true;group.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),this.mat(0xd9a47d));head.position.y=1.48;head.castShadow=true;group.add(head);
  group.position.set(-4.4+(index%3)*4.4,0,2.2+(Math.floor(index/3)*1.3));this.scene.add(group);return group;
 }
 pick(e){
  const r=this.renderer.domElement.getBoundingClientRect();this.pointer.x=((e.clientX-r.left)/r.width)*2-1;this.pointer.y=-((e.clientY-r.top)/r.height)*2+1;
  this.raycaster.setFromCamera(this.pointer,this.camera);const hits=this.raycaster.intersectObjects(this.objects,false);
  if(hits.length)this.onObject?.(hits[0].object.userData);
 }
 resize(){const w=this.container.clientWidth,h=this.container.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
 animate(){this.frame=requestAnimationFrame(()=>this.animate());this.controls.update();this.renderer.render(this.scene,this.camera);}
 addTableVisual(){const x=-4.4+this.tables.length*2.2,z=1.2;const t=this.box("Meja pelanggan",x,.95,z,1.8,.18,1.4,0x9a5d35,"table");this.tables.push(t);}
 setExpanded(on){if(on){this.box("Area tambahan",0,-.15,-10,15,.25,7,0xd9c39b);this.box("Dinding tambahan",0,2,-13.4,15,4,.25,0xe9d8b7);}}
 dispose(){cancelAnimationFrame(this.frame);this.renderer.dispose();}
}
