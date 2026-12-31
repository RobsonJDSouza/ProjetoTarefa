import {state,categories,today} from './estado.js';
import {changeCount,save} from './banco.js';
import {renderWork,toast} from './dashboard.js';

const $=id=>document.getElementById(id);
function fail(e){alert('Não foi possível salvar: '+e.message)}

$('activityCards').addEventListener('click',async e=>{
 const b=e.target.closest('[data-id]');if(!b||state.scope!==state.uid)return;
 try{await changeCount(state.uid,$('workDate').value,b.dataset.id,Number(b.dataset.delta));toast()}catch(e){fail(e)}
});

$('zeroDay').onclick=async()=>{
 if(state.scope!==state.uid||!confirm('Zerar todos os contadores deste dia?'))return;
 try{await save(`registros/${state.uid}/${$('workDate').value}`,{operator:state.name,counts:Object.fromEntries(categories.map(([id])=>[id,0]))});toast()}catch(e){fail(e)}
};

$('backToday').onclick=()=>{$('workDate').value=today;renderWork()};

$('workDate').onchange=renderWork;

$('historyTable').addEventListener('click',e=>{
 const b=e.target.closest('[data-open]');if(!b||state.scope!==state.uid)return;

$('workDate').value=b.dataset.open;renderWork();
 import('./dashboard.js').then(m=>m.setPage('chamados'));
});