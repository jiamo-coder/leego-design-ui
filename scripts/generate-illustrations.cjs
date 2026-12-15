const w='#faf5e9',a='#f8c465',b='#96d4ff',g='#84e2c3',r='#ff9279',k='#17191c',m='#bdc4c8',cs=[b,a,g]
let s=''
const add=x=>s+=x
function text(x,y,size,val,c=w,font='S',wt=900,anchor='middle'){add('<text x="'+x+'" y="'+y+'" font-family="'+font+'" font-weight="'+wt+'" text-anchor="'+anchor+'" font-size="'+size+'" fill="'+c+'">'+val+'</text>')}
function sans(x,y,size,val,c=m,anchor='middle',wt=400){text(x,y,size,val,c,'M',wt,anchor)}
const tint=(v,c)=>'<tspan fill="'+c+'">'+v+'</tspan>'
function box(x,y,W,H,rad,fill,stroke='none',o=1){add('<rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" rx="'+rad+'" fill="'+fill+'" stroke="'+stroke+'" opacity="'+o+'"/>')}
function path(d,c,width=2,fill='none',ex=''){add('<path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" fill="'+fill+'" '+ex+'/>')}
function dot(x,y,R,c){add('<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="'+c+'"/>')}
function light(x,y,c){dot(x,y,13,c+'20');dot(x,y,5,c);dot(x,y,2,w)}
function icon(type,x,y,size,c){
add('<g transform="translate('+x+' '+y+') scale('+size/100+')" filter="url(#shadow)">')
const P=(d,fill='none',sw=2.85,stroke=c)=>path(d,stroke,sw,fill),D=c+'33',L=c+'99'
if(type===0){
P('M-40 -21L0 -42 40 -21 0 1Z',L);P('M-40 -21L0 1V45L-40 22Z',D);P('M40 -21L0 1V45L40 22Z',c+'66')
P('M-21 -31L19 -10V7L27 3V-14L-13 -35Z',c,1);P('M-31 9l14 8m-14 -1l8 5',c,3);P('M-38 -20L0 1 38 -20','none',1.5,w)
}else if(type===1){
P('M-14 -26V-31Q-14 -40 -3 -40H34Q44 -40 44 -30V-3Q44 6 34 6V17L19 6H7',D)
P('M-43 -11Q-43 -22 -32 -22H11Q22 -22 22 -11V16Q22 26 11 26H-12L-30 42V26H-32Q-43 26 -43 16Z','url(#glass)')
for(let i=-1;i<=1;i++)dot(-10+i*15,2,4,c);P('M2 -30H30','none',3)
}else if(type===2){
P('M-26 -28L9 -40 45 -5Q49 0 44 6L21 32',D)
P('M-42 -23Q-43 -34 -34 -34L-4 -32 34 6Q39 12 33 18L8 43Q4 47 -2 41L-40 4Z','url(#glass)');dot(-25,-17,7,c);dot(-25,-17,3,k)
P('M-12 8L6 -10M-3 17L15 -1','none',4);P('M-26 -18Q-40 -45 -49 -35Q-54 -30 -42 -20','none',2,w)
}else if(type===3){
P('M-29 -29V-40H42V28H31',D);box(-42,-28,73,69,6,'url(#glass)',c);box(-39,-25,67,14,3,L)
P('M-41 -9H30M-41 8H30M-41 24H30M-17 -8V41','none',1.8)
P('M-9 0H18M-9 16H9M-9 32H23','none',4)
}else if(type===4){
P('M-38 8V-3A38 38 0 0 1 38 -3V8','none',5);P('M-30 -17Q0 -51 30 -17','none',3,w)
for(let X of [-43,26]){box(X,-6,17,35,6,'url(#glass)',c);box(X+4,-3,9,28,4,L)}
P('M37 29Q35 42 10 42','none',3);box(-6,38,20,8,4,c)
for(let i=-2;i<=2;i++){let h=[9,21,34,17,10][i+2];box(i*8-2,9-h/2,4,h,2,w)}
}else if(type===5){
P('M0 -44 Q18 -32 38 -30 V-9 Q38 26 0 45 Q-38 26 -38 -9 V-30 Q-17 -32 0 -44Z',D)
P('M-26 -20Q-11 -23 0 -30Q13 -23 26 -20V-9Q26 16 0 31Q-26 16 -26 -9Z',L,1.6)
P('M-13 -1L-3 10 15 -10','none',4,w)
}else if(type===7){
for(let i=0;i<3;i++)P('M-38 '+(-18+i*21)+'l38 -19 38 19 -38 19Z',i===0?L:D)
}
add('</g>')}
const fs=require('fs'),crypto=require('crypto')
const names=['package','message','tag','table','headset','shield',null,'layers','receipt','shop','search','trend','calendar']
const labels=['货源 物料 找货','评论 消息','报价 比价','汇总表 理数据','客服 耳麦','防护 安全','','图层 接入','票据 订单','门店 商铺','搜索 查询','趋势 增长','日历 排期']
const glass="<linearGradient id=\"glass\" x2=\".7\" y2=\"1\"><stop stop-color=\"#293640\"/><stop offset=\".55\" stop-color=\"#182129\"/><stop offset=\"1\" stop-color=\"#10161c\"/></linearGradient>"
function extra(i,c){
const P=(d,f='none',sw=2.85,col=c)=>path(d,col,sw,f),D=c+'33',L=c+'99'
if(i===8){P('M-18 -42H38V29H-18Z',D);P('M-37 -32H26V42L15 35 5 42 -6 35 -16 42 -27 35 -37 42Z','url(#glass)');P('M-24 -16H12M-24 -5H0M-24 7H12');P('M-3 23H12','none',4,w)}
if(i===9){box(-36,-12,72,49,5,'url(#glass)',c);P('M-32 -36H32L45 -9Q44 8 23 -4Q12 7 0 -4Q-11 7 -23 -4Q-44 8 -45 -9Z',D);P('M-19 -36L-23 -5M0 -36V-4M19 -36L23 -5');box(-23,11,18,26,2,L,c);box(6,11,19,14,2,D,c);P('M-31 -31H30','none',2,w)}
if(i===10){P('M12 21L34 43 43 34 21 12Z',L);dot(-9,-9,32,D);add('<circle cx="-9" cy="-9" r="32" fill="none" stroke="'+c+'" stroke-width="3"/>');P('M-31 -10Q-29 -27 -11 -31','none',2,w);P('M-24 -2L-14 -11 -4 -6 7 -18')}
if(i===11){for(let j=0;j<3;j++)box(-39+j*28,16-15*j,18,23+j*15,3,j===2?L:D,c);P('M-42 0L-19 -21 0 -14 34 -42M14 -42H34V-23','none',3.5);dot(0,-14,3,w)}
if(i===12){box(-35,-38,78,69,8,D,c);box(-42,-31,78,72,8,'url(#glass)',c);P('M-42 -10H36M-23 -41V-21M17 -41V-21');for(let x of [-24,-3,18])for(let y of [6,25])box(x-5,y-5,10,10,2,x===-3&&y===6?w:L)}
}
const output=process.argv[2]
if(!output||fs.existsSync(output))throw Error('请指定新的输出目录')
for(let [i,n] of names.entries()){
 if(!n)continue
 let id='illustration.'+n,dir=require('node:path').join(output,id)
 fs.mkdirSync(dir,{recursive:true})
 let [label,...aliases]=labels[i].split(' '),entry={id,label,aliases,source:i<8?'Geetimer · 六帧图二矢量源':'Leego UI · 经营插图扩展',rights:'project-reuse',defaultVariant:['blue','amber','amber','mint','amber'][i]||'blue',variants:{}}
 for(let [v,c] of Object.entries({blue:b,amber:a,mint:g})){
 s='';if(i<8)icon(i,0,0,100,c);else extra(i,c)
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-55 -55 110 110" stroke-linejoin="round" stroke-linecap="round"><defs>'+glass+'</defs>'+s.replace(' filter="url(#shadow)"','')+'</svg>'
 let file=v+'.svg';fs.writeFileSync(dir+'/'+file,svg);entry.variants[v]={file,format:'svg',sha256:crypto.createHash('sha256').update(svg).digest('hex')}
 }
 fs.writeFileSync(dir+'/index.json',JSON.stringify(entry,null,2))
}
