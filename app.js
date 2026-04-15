// SolGate — Frontend App Logic
// API_BASE points to your Debian 13 mini PC
const API_BASE = 'https://api.twoja-domena.tk'; // ZMIEŃ na swój adres VPS/API
const TOKEN_KEY = 'sg_token';
const EMAIL_KEY = 'sg_email';

// ── API HELPER ─────────────────────────────────────────────────
async function api(endpoint, method='GET', body=null) {
  const headers = {'Content-Type':'application/json','X-API-Key': window.SG_KEY||''};
  const tok = localStorage.getItem(TOKEN_KEY);
  if(tok) headers['Authorization'] = 'Bearer '+tok;
  const opts = {method, headers};
  if(body) opts.body = JSON.stringify(body);
  try {
    const r = await fetch(API_BASE+'/api/'+endpoint, opts);
    return await r.json();
  } catch(e) {
    return {error:'Brak połączenia z serwerem ('+API_BASE+')'};
  }
}

// ── LIVE STATS ─────────────────────────────────────────────────
async function loadStats() {
  const d = await api('stats');
  if(d.error) return;
  // Hero stats
  const hu=document.getElementById('hs-users');
  const ha=document.getElementById('hs-ads');
  const hp=document.getElementById('hs-paid');
  if(hu) animNum(hu, 0, d.users||0);
  if(ha) animNum(ha, 0, d.ads_watched||0);
  if(hp){ hp.textContent=(parseFloat(d.total_paid_eur||0).toFixed(2))+' EUR'; }
  // Stats section
  const su=document.getElementById('st-users');
  const sa=document.getElementById('st-ads');
  const sp=document.getElementById('st-paid');
  if(su) animNum(su, 0, d.users||0);
  if(sa) animNum(sa, 0, d.ads_watched||0);
  if(sp){ sp.textContent=parseFloat(d.total_paid_eur||0).toFixed(2)+' EUR'; }
}

function animNum(el, from, to, dur=900) {
  const s=performance.now();
  (function t(now){
    const p=Math.min((now-s)/dur,1);
    const e=1-Math.pow(1-p,3);
    el.textContent=Math.round(from+(to-from)*e).toLocaleString('pl');
    if(p<1) requestAnimationFrame(t);
  })(performance.now());
}

// ── PHONE DEMO ANIMATION ───────────────────────────────────────
function animateDemo() {
  const el = document.getElementById('demo-pts');
  const eu = document.getElementById('demo-eur');
  const bar= document.getElementById('demo-bar');
  if(!el) return;
  let pts=0;
  setInterval(()=>{
    pts = Math.min(pts+10, 5000);
    el.textContent = pts.toLocaleString('pl')+' pkt';
    if(eu) eu.textContent = (pts*0.01).toFixed(2)+' EUR';
    if(bar) bar.style.width = (pts/5000*100)+'%';
    if(pts>=5000) pts=0;
  }, 800);
}

// ── NAVBAR ─────────────────────────────────────────────────────
function initNav() {
  const hb = document.getElementById('hamburger');
  const nl = document.querySelector('.nav-links');
  if(hb && nl) hb.onclick = ()=>nl.classList.toggle('open');

  const nb = document.getElementById('navbar');
  window.addEventListener('scroll',()=>{
    if(nb) nb.style.background = window.scrollY>40?'rgba(8,8,24,.97)':'rgba(8,8,24,.8)';
  });
  document.getElementById('yr') && (document.getElementById('yr').textContent=new Date().getFullYear());
}

// ── AUTH HELPERS ───────────────────────────────────────────────
function isLoggedIn() { return !!localStorage.getItem(TOKEN_KEY); }

function requireLogin() {
  if(!isLoggedIn()) { window.location.href='login.html'; return false; }
  return true;
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EMAIL_KEY);
  window.location.href='login.html';
}

// ── REGISTER PAGE ──────────────────────────────────────────────
async function initRegister() {
  const form=document.getElementById('reg-form');
  const step1=document.getElementById('step-register');
  const step2=document.getElementById('step-verify');
  if(!form) return;

  form.onsubmit = async e=>{
    e.preventDefault();
    setLoading(true);
    showAlert('','');
    const d = await api('register','POST',{
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      password: form.password.value,
    });
    setLoading(false);
    if(d.error) { showAlert(d.error,'err'); return; }
    localStorage.setItem(EMAIL_KEY, form.email.value.trim());
    step1.style.display='none';
    step2.style.display='block';
    document.querySelector('.auth-box h1').textContent='Potwierdź email';
    document.querySelector('.auth-box .sub').textContent='Kod wysłany na: '+form.email.value.trim();
  };

  const vform=document.getElementById('verify-form');
  if(vform) vform.onsubmit = async e=>{
    e.preventDefault();
    setLoading(true);
    const d = await api('verify','POST',{
      email: localStorage.getItem(EMAIL_KEY),
      code: vform.code.value.trim(),
      purpose: 'register'
    });
    setLoading(false);
    if(d.error) { showAlert(d.error,'err'); return; }
    showAlert('Konto zweryfikowane! Przekierowanie...','ok');
    setTimeout(()=>window.location.href='login.html?verified=1',1500);
  };
}

// ── LOGIN PAGE ─────────────────────────────────────────────────
async function initLogin() {
  const form=document.getElementById('login-form');
  if(!form) return;
  if(isLoggedIn()) { window.location.href='dashboard.html'; return; }
  const p=new URLSearchParams(location.search);
  if(p.get('verified')) showAlert('Konto zweryfikowane! Możesz się zalogować.','ok');

  form.onsubmit = async e=>{
    e.preventDefault();
    setLoading(true);
    showAlert('','');
    const d = await api('login','POST',{
      email: form.email.value.trim(),
      password: form.password.value
    });
    setLoading(false);
    if(d.error) { showAlert(d.error,'err'); return; }
    localStorage.setItem(TOKEN_KEY, d.token);
    localStorage.setItem(EMAIL_KEY, form.email.value.trim());
    window.location.href='dashboard.html';
  };
}

// ── DASHBOARD ──────────────────────────────────────────────────
async function initDashboard() {
  if(!requireLogin()) return;
  const d = await api('me');
  if(d.error) { logout(); return; }
  const u=d.user;

  // KPI
  setText('d-points', u.points?.toLocaleString('pl'));
  setText('d-eur',    (u.points*0.01).toFixed(2)+' EUR');
  setText('d-total',  u.total_earned?.toLocaleString('pl'));
  setText('d-ads',    u.ads_today+' / '+u.ads_total+' łącznie');
  setText('d-level',  'Lvl '+u.level+' · '+['','Beginner','Explorer','Hunter','Veteran','Legend'][u.level||1]);
  setText('d-name',   u.display_name||'Użytkownik');

  // Progress bars
  const wp=Math.min(100,Math.round((u.points/5000)*100));
  setWidth('bar-withdrawal', wp); setText('bar-w-txt', u.points+' / 5000 pkt');
  setText('bar-w-pct', wp+'%');

  const lvlT=[0,500,2000,6000,15000];
  const lv=u.level||1;
  const lp=lv<5?Math.min(100,Math.round(((u.total_earned-lvlT[lv-1])/(lvlT[lv]-lvlT[lv-1]))*100)):100;
  setWidth('bar-level',lp); setText('bar-lv-txt', lv<5?u.total_earned+' / '+lvlT[lv]+' pkt':'MAX');
  setText('bar-lv-pct', lp+'%');

  // Withdraw button visibility
  const wb=document.getElementById('btn-withdraw');
  if(wb) { wb.style.display=u.points>=5000?'inline-block':'none'; }

  // Cooldown
  initCooldown(u.last_ad_ts||0, u.points_per_ad||10);

  // Recent withdrawals
  const wd = await api('withdrawals');
  if(wd.withdrawals) renderWithdrawals(wd.withdrawals.slice(0,5), 'd-hist');
}

function initCooldown(lastTs, ppa) {
  const btn=document.getElementById('earn-btn');
  const cd =document.getElementById('earn-cd');
  if(!btn) return;
  setText('earn-hint-pts','+'+ppa);

  function tick(){
    const now=Math.floor(Date.now()/1000);
    const left=Math.max(0,60-(now-lastTs));
    if(left>0){
      btn.disabled=true;
      btn.textContent='Następna reklama za '+left+'s';
      if(cd) cd.textContent='';
    } else {
      btn.disabled=false;
      btn.textContent='▶  Oglądaj reklamę';
    }
  }
  setInterval(tick,1000); tick();

  btn.onclick = async ()=>{
    btn.disabled=true;
    btn.textContent='⏳ Ładowanie...';
    // After ad completes (Start.io fires callback) call ad-complete
    const d = await api('ad-complete','POST',{});
    if(d.error){ showToast(d.error,'err'); btn.disabled=false; btn.textContent='▶  Oglądaj reklamę'; return; }
    lastTs=Math.floor(Date.now()/1000);
    showToast('+'+d.points_earned+' punktów!','ok');
    setTimeout(()=>location.reload(),1500);
  };
}

// ── WITHDRAWAL PAGE ────────────────────────────────────────────
async function initWithdrawal() {
  if(!requireLogin()) return;
  const d=await api('me');
  if(d.error){logout();return;}
  const u=d.user;
  // Populate summary
  setText('w-pts','5 000 pkt');
  setText('w-eur','50.00 EUR');
  setText('w-cur',u.points?.toLocaleString('pl')+' pkt');
  const si=document.getElementById('w-wallet-val');
  if(si && u.wallet_sol) si.value=u.wallet_sol;

  // Step 1 — request code
  const f1=document.getElementById('w-form1');
  if(f1) f1.onsubmit=async e=>{
    e.preventDefault();
    const wallet=f1.wallet.value.trim();
    if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet)){showAlert('Nieprawidłowy adres Solana','err');return;}
    setLoading(true);
    const d2=await api('withdrawal/request','POST',{wallet,sol_price:0});
    setLoading(false);
    if(d2.error){showAlert(d2.error,'err');return;}
    localStorage.setItem('sg_pwallet',wallet);
    document.getElementById('w-step1').style.display='none';
    document.getElementById('w-step2').style.display='block';
  };

  // Step 2 — confirm code
  const f2=document.getElementById('w-form2');
  if(f2) f2.onsubmit=async e=>{
    e.preventDefault();
    setLoading(true);
    const d3=await api('verify','POST',{
      email:localStorage.getItem(EMAIL_KEY),
      code:f2.code.value.trim(),
      purpose:'withdrawal'
    });
    setLoading(false);
    if(d3.error){showAlert(d3.error,'err');return;}
    document.getElementById('w-step2').style.display='none';
    document.getElementById('w-step3').style.display='block';
  };
}

// ── HELPERS ────────────────────────────────────────────────────
function setText(id,v){const e=document.getElementById(id);if(e)e.textContent=v;}
function setWidth(id,v){const e=document.getElementById(id);if(e)e.style.width=v+'%';}
function setLoading(on){
  const b=document.querySelectorAll('button[type=submit]');
  b.forEach(x=>{x.disabled=on;if(on)x.dataset.orig=x.textContent,x.textContent='Proszę czekać...';else if(x.dataset.orig)x.textContent=x.dataset.orig;});
}
function showAlert(msg,type){
  const e=document.getElementById('alert');
  if(!e)return;
  e.textContent=msg;
  e.className='alert '+(type==='err'?'alert-err':'alert-ok');
  e.style.display=msg?'block':'none';
}
function showToast(msg,type='ok'){
  const t=document.createElement('div');
  t.textContent=msg;
  Object.assign(t.style,{
    position:'fixed',bottom:'24px',right:'24px',zIndex:'9999',
    background:type==='ok'?'rgba(0,30,20,.95)':'rgba(30,0,12,.95)',
    border:'1px solid '+(type==='ok'?'#14F195':'#FF4081'),
    color:type==='ok'?'#14F195':'#FF4081',
    padding:'12px 20px',borderRadius:'12px',fontSize:'15px',fontWeight:'700'
  });
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),3000);
}
function renderWithdrawals(list, containerId){
  const c=document.getElementById(containerId);
  if(!c||!list.length){if(c)c.innerHTML='<tr><td colspan="5" style="text-align:center;color:#44446A;padding:24px">Brak wypłat</td></tr>';return;}
  const statMap={pending:'b-pend',paid:'b-paid',rejected:'b-rej',processing:'b-pend'};
  const statLbl={pending:'Oczekuje',paid:'Wypłacono',rejected:'Odrzucono',processing:'W toku'};
  c.innerHTML=list.map(w=>`
    <tr>
      <td>${new Date(w.created_at||w.timestamp).toLocaleDateString('pl')}</td>
      <td style="color:#fff;font-weight:700">${parseFloat(w.eur_amount).toFixed(2)} EUR</td>
      <td>${parseFloat(w.sol_amount).toFixed(4)} SOL</td>
      <td style="font-family:monospace;font-size:11px">${(w.wallet_address||'').slice(0,8)}...${(w.wallet_address||'').slice(-6)}</td>
      <td><span class="badge ${statMap[w.status]||'b-pend'}">${statLbl[w.status]||w.status}</span></td>
    </tr>`).join('');
}

// ── INIT ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', ()=>{
  initNav();
  loadStats();
  animateDemo();
  const page=document.body.dataset.page;
  if(page==='register')  initRegister();
  if(page==='login')     initLogin();
  if(page==='dashboard') initDashboard();
  if(page==='withdrawal')initWithdrawal();
  // Logout button
  document.getElementById('btn-logout')?.addEventListener('click', logout);
});
