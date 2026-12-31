import {state,categories,today,localDate} from './estado.js';

const $=id=>document.getElementById(id);

export const rec=date=>{
  const found=Object.values(state.data).find(r=>r.date===date);
  return found||{operator:state.name,counts:{}};
};

export function total(r){
  return categories.reduce(
    (s,[id])=>s+(Number(r?.counts?.[id])||0),0
  );
}

export function toast(){
  const t=$('toast');
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),1300);
}

export function esc(s){
  return String(s||'').replace(/[&<>"']/g,c=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c]));
}

export function dateBR(d){
  if(!d)return '';
  const [y,m,day]=d.split('-');
  return `${day}/${m}/${y}`;
}

export function setPage(p){
  document.querySelectorAll('[id^="page-"]')
    .forEach(el=>el.classList.toggle(
      'hidden',el.id!=='page-'+p
    ));

  document.querySelectorAll('.nav')
    .forEach(b=>b.classList.toggle(
      'active',b.dataset.page===p
    ));

  $('topTitle').textContent={
    dashboard:'Dashboard',
    chamados:'Chamados',
    historico:'Histórico',
    relatorios:'Relatórios',
    usuarios:'Usuários'
  }[p];
}

document.querySelectorAll('.nav[data-page]')
  .forEach(b=>b.addEventListener(
    'click',()=>setPage(b.dataset.page)
  ));

document.querySelectorAll('[data-goto]')
  .forEach(b=>b.addEventListener(
    'click',()=>setPage(b.dataset.goto)
  ));

function metricsMarkup(items){
  return items.map(([label,value,icon])=>`
    <div class="card metric">
      <div class="metric-top">
        <span>${label}</span>
        <span class="metric-icon">${icon}</span>
      </div>
      <strong>${value}</strong>
      <small>no período selecionado</small>
    </div>
  `).join('');
}

function barsMarkup(r){
  const max=Math.max(
    1,...categories.map(([id])=>Number(r?.counts?.[id])||0)
  );

  return categories.map(([id,label])=>{
    const n=Number(r?.counts?.[id])||0;

    return `
      <div class="bar-row">
        <span>${label}</span>
        <div class="track">
          <div class="fill" style="width:${n/max*100}%"></div>
        </div>
        <strong>${n}</strong>
      </div>
    `;
  }).join('');
}

function records(){
  return Object.values(state.data)
    .filter(r=>r&&r.counts&&/^\d{4}-\d{2}-\d{2}$/.test(r.date));
}

export function renderDashboard(){
  const date=$('dashDate').value||today;

  const dayRecords=records().filter(r=>r.date===date);

  const counts=Object.fromEntries(
    categories.map(([id])=>[id,0])
  );

  dayRecords.forEach(r=>{
    categories.forEach(([id])=>{
      counts[id]+=Number(r.counts[id])||0;
    });
  });

  const t=dayRecords.reduce((s,r)=>s+total(r),0);

  $('metrics').innerHTML=metricsMarkup([
    ['Total de atividades',t,'▦'],
    ['Mensagens HD',counts.hd,'✉'],
    ['Mensagens Slack',counts.slack,'#'],
    ['Atendimentos especiais',
      counts.cancel+counts.similar+counts.warranty,'✓']
  ]);

  $('bars').innerHTML=barsMarkup({counts});

  $('chartDate').textContent=dateBR(date);
  $('dashTotal').textContent=t;

  $('dashOperator').textContent=
    state.scope==='all'
      ? `${dayRecords.length} usuário(s) com registros`
      : (dayRecords[0]?.operator||state.name);

  $('miniHd').textContent=counts.hd;
  $('miniSlack').textContent=counts.slack;
  $('miniCancel').textContent=counts.cancel;
  $('miniWarranty').textContent=counts.warranty;

  const recent=records()
    .sort((a,b)=>b.date.localeCompare(a.date))
    .slice(0,5);

  $('recent').innerHTML=recent.length?`
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Responsável</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${recent.map(r=>`
            <tr>
              <td>${dateBR(r.date)}</td>
              <td>${esc(r.operator)||'—'}</td>
              <td><strong>${total(r)}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `:'<div class="empty">Nenhum registro encontrado.</div>';
}

export function renderWork(){
  const d=$('workDate').value||today;

  const r=records().find(r=>r.date===d)||{
    operator:state.name,
    counts:{}
  };

  $('operator').value=r.operator||state.name;

  $('workMetrics').innerHTML=metricsMarkup([
    ['Total do dia',total(r),'▦'],
    ['Mensagens HD',r.counts.hd||0,'✉'],
    ['Mensagens Slack',r.counts.slack||0,'#'],
    ['Garantias',r.counts.warranty||0,'✓']
  ]);

  $('activityCards').innerHTML=categories.map(([id,label])=>`
    <article class="activity">
      <h3>${label}</h3>
      <div class="activity-count">${Number(r.counts[id])||0}</div>
      <div class="stepper">
        <button class="minus" data-id="${id}" data-delta="-1">−</button>
        <button class="plus" data-id="${id}" data-delta="1">+ Adicionar</button>
      </div>
    </article>
  `).join('');
}

export function renderHistory(){
  const rows=records()
    .sort((a,b)=>b.date.localeCompare(a.date)||
      a.operator.localeCompare(b.operator));

  $('historyTable').innerHTML=rows.length?`
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Responsável</th>
            ${categories.map(c=>`<th>${c[1]}</th>`).join('')}
            <th>Total</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r=>`
            <tr>
              <td>${dateBR(r.date)}</td>
              <td>${esc(r.operator)||'—'}</td>
              ${categories.map(([id])=>`
                <td>${Number(r.counts[id])||0}</td>
              `).join('')}
              <td><strong>${total(r)}</strong></td>
              <td>
                ${state.scope===state.uid
                  ? `<button class="table-action" data-open="${r.date}">Abrir</button>`
                  : '—'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `:'<div class="empty">Ainda não há dias registrados.</div>';
}

function filteredRecords(){
  const rows=records();

  if($('period').value==='all')return rows;

  const ym=today.slice(0,7);

  return rows.filter(r=>r.date.startsWith(ym));
}

export function renderReports(){
  const rows=filteredRecords();

  const agg=Object.fromEntries(
    categories.map(([id])=>[id,0])
  );

  let grand=0;

  rows.forEach(r=>{
    grand+=total(r);

    categories.forEach(([id])=>{
      agg[id]+=Number(r.counts[id])||0;
    });
  });

  const dates=new Set(rows.map(r=>r.date));

  $('reportMetrics').innerHTML=metricsMarkup([
    ['Total de atividades',grand,'▦'],
    ['Dias registrados',dates.size,'◷'],
    ['Média por dia',dates.size?(grand/dates.size).toFixed(1):0,'↗'],
    ['Mensagens HD + Slack',agg.hd+agg.slack,'✉']
  ]);

  const fake={counts:agg};

  $('reportBars').innerHTML=
    '<div class="panel-head" style="margin-top:10px"><h2>Atividades por categoria</h2></div>'+
    barsMarkup(fake);
}

export function renderAll(){
  renderDashboard();
  renderWork();
  renderHistory();
  renderReports();
}

$('dashDate').value=today;
$('workDate').value=today;
$('dashDate').onchange=renderDashboard;