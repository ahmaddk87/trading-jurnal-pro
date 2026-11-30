const $=id=>document.getElementById(id);let trades=JSON.parse(localStorage.getItem('tjp_trades')||'[]');let deferredPrompt=null;
const money=n=>'Rp '+Number(n||0).toLocaleString('id-ID',{maximumFractionDigits:2});
$('date').value=new Date().toISOString().slice(0,10);
function save(){localStorage.setItem('tjp_trades',JSON.stringify(trades));render()}
function render(){
 const total=trades.reduce((s,t)=>s+t.pnl,0),wins=trades.filter(t=>t.pnl>0).length,loss=trades.filter(t=>t.pnl<0).length;
 $('totalPnl').textContent=money(total);$('totalPnl').className=total>0?'positive':total<0?'negative':'';
 $('winRate').textContent=(trades.length?Math.round(wins/trades.length*100):0)+'%';$('winLoss').textContent=`${wins} menang · ${loss} kalah`;$('totalTrades').textContent=trades.length;
 drawChart();renderList();
}
function drawChart(){const c=$('chart'),ctx=c.getContext('2d'),w=c.clientWidth||600,h=190,dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const vals=[];let sum=0;[...trades].reverse().forEach(t=>{sum+=t.pnl;vals.push(sum)});if(!vals.length){$('chartEmpty').style.display='block';return}$('chartEmpty').style.display='none';
 const min=Math.min(0,...vals),max=Math.max(0,...vals),range=max-min||1,pad=18;ctx.strokeStyle='#263650';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,h-pad);ctx.lineTo(w,h-pad);ctx.stroke();
 ctx.beginPath();vals.forEach((v,i)=>{const x=vals.length===1?w/2:pad+i*(w-2*pad)/(vals.length-1),y=h-pad-(v-min)/range*(h-2*pad);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#40d69a';ctx.lineWidth=2.5;ctx.stroke();
}
function renderList(){const q=$('search').value.toLowerCase(),f=$('resultFilter').value;const shown=trades.map((t,i)=>({...t,index:i})).filter(t=>(t.pair+' '+t.strategy).toLowerCase().includes(q)&&(f==='all'||(f==='win'&&t.pnl>0)||(f==='loss'&&t.pnl<0)||(f==='zero'&&t.pnl===0))).sort((a,b)=>b.date.localeCompare(a.date));
 $('tradeList').innerHTML=shown.length?shown.map(t=>`<article class="trade"><div class="trade-top"><div><div class="trade-title">${esc(t.pair)} · ${esc(t.direction)}</div><div class="trade-meta">${esc(t.date)} · ${esc(t.timeframe)} · ${esc(t.strategy||'Tanpa strategi')}</div></div><strong class="${t.pnl>0?'positive':t.pnl<0?'negative':''}">${t.pnl>0?'+':''}${money(t.pnl)}</strong></div><div class="trade-meta">Entry: ${esc(t.entry||'—')} · SL: ${esc(t.sl||'—')} · TP: ${esc(t.tp||'—')} · Size: ${esc(t.size||'—')}</div>${t.notes?`<div class="trade-note">${esc(t.notes)}</div>`:''}<div class="trade-actions"><button class="small-btn" data-delete="${t.index}">Hapus catatan</button></div></article>`).join(''):'<div class="panel empty">Belum ada transaksi yang cocok.</div>';
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab,.page').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active');if(b.dataset.tab==='dashboard')drawChart()}));
$('tradeForm').addEventListener('submit',e=>{e.preventDefault();const amount=Math.abs(Number($('pnl').value));const kind=$('resultType').value;const pnl=kind==='loss'?-amount:(kind==='zero'?0:amount);if(!Number.isFinite(amount))return;trades.push({date:$('date').value,pair:$('pair').value.trim().toUpperCase(),timeframe:$('timeframe').value,direction:$('direction').value,strategy:$('strategy').value,entry:$('entry').value,sl:$('sl').value,tp:$('tp').value,size:$('size').value,pnl,notes:$('notes').value});save();e.target.reset();$('date').value=new Date().toISOString().slice(0,10);document.querySelector('[data-tab="dashboard"]').click()});
$('tradeList').addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(b&&confirm('Hapus catatan transaksi ini?')){trades.splice(Number(b.dataset.delete),1);save()}});
$('search').addEventListener('input',renderList);$('resultFilter').addEventListener('change',renderList);
$('exportBtn').addEventListener('click',()=>{const cols=['date','pair','timeframe','direction','strategy','entry','sl','tp','size','pnl','notes'];const csv=[cols.join(','),...trades.map(t=>cols.map(k=>'"'+String(t[k]??'').replace(/"/g,'""')+'"').join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='trading-journal-pro.csv';a.click();URL.revokeObjectURL(a.href)});
window.addEventListener('resize',drawChart);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').classList.remove('hidden')});
$('installBtn').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').classList.add('hidden')});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();