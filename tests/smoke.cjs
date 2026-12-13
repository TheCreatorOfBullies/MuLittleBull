const fs=require('fs'),vm=require('vm');let js=fs.readFileSync('src/game/engine.js','utf8').replace('export function startGame(canvas)', 'function startGame(canvas)');
js=js.replace(/\n}\s*$/, '\n globalThis.testAPI={startLevel,invForLevel,updateGame,render,getG:()=>G,spawnBoss,drawBossWarning,hurtProp,doorOpen,killEnemy,step,updCut,cheat:(s)=>{state="pause";emit("bull-cheat",{detail:s})},getState:()=>state,getGod:()=>godMode};\n}');
const handlers={}; const emit=(name,e={})=>(handlers[name]||[]).forEach(f=>f(e));
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:()=>{}});
const canvas=()=>({width:480,height:270,style:{},getContext:()=>ctx,addEventListener:()=>{},getBoundingClientRect:()=>({left:0,top:0,width:480,height:270}),focus:()=>{}});
const sandbox={emit,console,Math,Map,Set,WeakMap,Uint8Array,Uint8ClampedArray,Float32Array,JSON,ImageData:class{},document:{createElement:canvas},localStorage:{getItem:()=>null,setItem:()=>{}},innerWidth:960,innerHeight:540,addEventListener:(n,f)=>(handlers[n]??=[]).push(f),requestAnimationFrame:()=>{},setInterval:()=>1,clearInterval:()=>{},Event:class{constructor(type){this.type=type}},CustomEvent:class{constructor(type,o){this.type=type;this.detail=o.detail}},window:{addEventListener:(n,f)=>(handlers[n]??=[]).push(f),dispatchEvent:e=>emit(e.type,e)}};
vm.createContext(sandbox);vm.runInContext(js+'\nstartGame(globalThis.cv)',Object.assign(sandbox,{cv:canvas()}));let api=sandbox.testAPI;
api.startLevel(0);for(let i=0;i<60;i++)api.updateGame(1/60);api.render();
for(let n=1;n<=20;n++){api.invForLevel(n);api.startLevel(n);for(let i=0;i<5;i++)api.updateGame(1/60);api.render();}
api.cheat('iloo101&');if(!api.getGod())throw Error('god cheat failed');api.cheat('fgo-4');if(api.getG().lvl!==4)throw Error('level cheat failed');const crate=api.getG().pr.find(o=>o.indestructible);api.hurtProp(crate,100,'shot');if(crate.dead||crate.hp!==18)throw Error('puzzle crate broken');
console.log('Smoke: tutorial, all 20 levels, rendering, cheats and puzzle crate passed');
