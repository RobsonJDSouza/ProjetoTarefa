import {db} from './firebase-config.js';
import {ref,onValue,set,runTransaction} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';
export const watch=(path,cb,err)=>onValue(ref(db,path),s=>cb(s.val()||{}),err);
export const save=(path,value)=>set(ref(db,path),value);
export const changeCount=(uid,date,id,delta)=>runTransaction(ref(db,`registros/${uid}/${date}/counts/${id}`),v=>Math.max(0,(Number(v)||0)+delta));
