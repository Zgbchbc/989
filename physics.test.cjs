// Run with node physics.test.cjs. The canvas is mocked, so these checks cover simulation state only.
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/index.html','utf8');
const program = html.split('<script>')[1].split('</script>')[0];
const mock = `const noop=()=>{},ctx=new Proxy({createImageData:()=>({data:new Uint8Array(640*240*4)}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx},{get:(t,k)=>t[k]||noop}),el=()=>({clientHeight:720,clientWidth:960,classList:ctx,style:ctx,getContext:()=>ctx,children:[],append(a){this.children.push(a)},firstChild:{getContext:()=>ctx}}),els={},document={querySelector:s=>els[s]??=el(),body:el(),createElement:el,querySelectorAll:s=>s==='input'?[44,0,400,20,98,6,55].map(value=>({value})):[]},window={},devicePixelRatio=1,requestAnimationFrame=noop,Path2D=class{lineTo(){} closePath(){}};
`;
const checks = `let count=0;
function check(ok,msg){if(!ok)throw Error(msg);count++}
function step(n){for(let i=0;i<n;i++)tick();draw()}
function drop(k,h=4,temp=20,f=0,x=W/2){mat=k;shape=f;initial.value=temp;autoMass();return spawn(x,-h-radius())}
function stable(){for(let b of balls)check(Number.isFinite(b.x+b.y+b.vx+b.vy+b.temp+b.m)&&b.m>0&&b.r>0&&b.y<=4.401-b.r,'invalid body '+scene);for(let l of layers)check(l.h.every(Number.isFinite),'cloth unstable');check(u.every(Number.isFinite)&&floorCells.every(a=>Number.isFinite(a.temp+a.cold)),'surface unstable')}
for(let n=0;n<7;n++){
 for(let j=0;j<2;j++){
 select(n);grav.value=j?200:10;vis.value=j?100:0;drySand=!!j;
 for(let k=0;k<mats.length;k++){diam.value=k%2?10:90;let b=drop(k,k%3?30:0,[-200,20,3200][k%3],k%8,W*(k%9+1)/10);if(k%6===0)b.m=b.m0=j?15000:.01}
 pour(W/2);for(let i=0;i<8;i++){step(100);stable()}
 c.clientWidth=380;resize();step(10);stable();c.clientWidth=960;resize();step(10);stable()
 }
 console.log('stress OK',n)
}
grav.value=98;diam.value=44;
for(liquid=0;liquid<8;liquid++){
 select(0);let heavy=drop(0,4,20,0,W*.25),light=drop(7,4,20,0,W*.75);step(1400);stable();console.log('fluid',liquid,heavy.y.toFixed(2),light.y.toFixed(2));check(heavy.y>light.y,'density');clearScene();pour(W/2);step(115);check(floorCells[64].temp<20,'cooling');drop(0,10,900);step(380);stable()
}
liquid=0;select(0);
for(let f=0;f<fabrics.length;f++){layers=[layer(f)];select(2);drop(1,1,560);step(480);stable();check(f!==19||!layers[0].burn.some(Boolean),'glass fabric')}
layers=Array.from({length:20},(_,i)=>layer(i));select(2);drop(0,30);step(480);stable();console.log('20 layers',layers.filter(l=>l.cuts.size).length)
layers=[layer(0)];select(0);let wood=drop(1,4,560);step(1000);check(wood.out&&!wood.fire&&wood.m>0,'quench');check(Math.abs(wood.y)<.22,'buoyancy');
select(1);let alu=drop(4),steel=drop(0,4,20,0,W/4);step(1200);check(alu.gone&&!steel.gone,'metal melting');
select(3);let gold=drop(9),marble=drop(16,4,20,0,W/4);step(960);check(gold.m===gold.m0&&marble.gone,'acid');
select(4);let bounce=drop(3);step(200);check(bounce.y<-.8,'rebound');select(5);
for(drySand of [true,false]){clearScene();let b=drop(25,2,2600);step(1450);console.log(drySand,b.y,glassPatches.map(a=>[a.fused,a.solid]));check(glassPatches.some(a=>a.solid>.5),'glass');check(Math.abs(b.vy)<.005,'sand')}
select(6);let gel=drop(0);step(900);check(Math.abs(gel.vy)<.02,'gel');
select(4);let tr=drop(3);step(140);let first=$('#impact').textContent;step(850);check(first===$('#impact').textContent&&parseFloat(first)>8.7&&parseFloat(first)<9.2,'impact changed '+first);
c.getBoundingClientRect=()=>({left:0,top:0});grab={b:tr,x:tr.x,y:tr.y,t:0,id:1};c.onpointermove({pointerId:1,clientX:S*W/2,clientY:S*(Y-1.22),timeStamp:250});c.onpointerup({pointerId:1,timeStamp:450});step(120);check(first!==$('#impact').textContent,'repeat throw');
select(5);drySand=true;pour(W/2);step(130);check(floorCells[64].cold===0&&floorCells[64].temp<0,'dry freeze');
select(0);pour(W/2);pour(W/2);step(120);let icy=drop(1,1);step(240);check(icy.onIce,'ice support');let heavyBall=drop(25,15,20,0,W/2+.5);step(420);check(heavyBall.y>1,'ice breaks');
select(0);let speeds=[];for(let k of [14,0]){clearScene();let obj=drop(k,30);step(395);speeds.push(obj.recorded)}check(speeds[0]<speeds[1],'air drag');console.log('speed',speeds);


for(let f of [.17,.5,.75]){
 layers=[layer(1)];select(2);let l=layers[0],p=nearest(W*f,0);
 grab={p,x:f*W,y:-2};pullCloth();let n=[...l.cuts][0];
 step(600);
 check(l.h[n]>.6&&l.h[n+1]>.6,'hanging ends');
 let X=f>=.5?.45:W-.45,other=nearest(X,1.35);
 if(!other)throw Error('no grab');grab={p:other,x:X,y:-1.8};pullCloth();
 for(let i=0;i<240;i++)tick();
 check(l.gone,'rag')
}
for(let [temp,h] of [[1200,.2],[1200,4],[20,.2]]){
 select(0);pour(W/2);pour(W/2);step(120);let ball=drop(0,h,temp),contacts=0,prev=false;
 for(let i=0;i<420;i++){tick();if(ball.onIce&&!prev)contacts++;prev=ball.onIce}
 console.log(temp,h,contacts,ball.y,fractureInfo,floorCells[64].cold);
 check(temp===1200?ball.y>1&&contacts<=1&&floorCells[64].cold<.12:ball.onIce,'ice penetration')
}
select(2);layers=[layer(1)];current=0;$('#hundred').onclick();check(layers.length===100,'100 layers');height.value=-380;$('#drop').onclick();step(190);check(layers.every(l=>l.cuts.size)&&balls[0].y>3,'press through stack');console.log('stack',layers.length,balls[0].y);$('#single').onclick();let hand=drop(1,1);grab={id:1,b:hand,t:0,x:hand.x,y:hand.y};c.onpointermove({pointerId:1,clientX:S*W/2,clientY:S*(Y+2),timeStamp:250});check(hand.y>1.99&&layers[0].cuts.size===1,'manual press');select(0);check(+height.value===0,'reset height');
select(2);layers=[layer(0)];current=0;appendLayers(99);pour(W/2);step(40);check(layers[0].frost[32]>0&&layers[1].frost[32]===0&&layers[99].frost[32]===0,'top first');step(160);check(layers[15].frost[32]>.1&&layers[50].frost[32]===0,'middle');step(850);console.log(report);check(layers.every(l=>l.frost[32]>.3),'all 100 freeze');clearScene();tearLayer(layers[0],32);pour(W/2);step(40);check(layers[1].frost[32]>0,'gap');
console.log('Assertions:',count)`;
vm.runInNewContext([mock, program, checks].join('\n'), {console,performance});
