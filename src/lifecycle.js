import {transactionsStatusNumberToName,executionResultNumberToName} from 'genlayer-js/types';
const failures=new Set(['CANCELED','CANCELLED','UNDETERMINED','LEADER_TIMEOUT','VALIDATORS_TIMEOUT','FAILED','EXPIRED']);
export function transactionState(tx){
 const status=String(tx?.statusName??tx?.status_name??transactionsStatusNumberToName[String(tx?.status)]??tx?.status??'PENDING').toUpperCase();
 const receipts=tx?.consensus_data?.leader_receipt;
 const leader=Array.isArray(receipts)?receipts.find(r=>r.mode==='leader')??receipts[0]:receipts;
 const execution=tx?.txExecutionResultName??executionResultNumberToName[String(tx?.txExecutionResult)]??leader?.execution_result;
 const name=String(typeof execution==='string'?execution:execution?.result_name??'').toUpperCase();
 const code=execution?.result;
 const sdkCode=tx?.txExecutionResult;
 const error=(sdkCode!==undefined&&Number(sdkCode)>1)||failures.has(status)||['ERROR','REVERT','VM_ERROR','INTERNAL_ERROR','FINISHED_WITH_ERROR','FINISHED_WITH_USER_ERROR','FINISHED_WITH_VM_ERROR'].includes(name)||(code!==undefined&&Number(code)!==0);
 if(error)return {phase:'failed',status,terminal:true,message:'Execution failed. Inspect the receipt before retrying.'};
 if(status==='FINALIZED')return name==='FINISHED_WITH_RETURN'||name==='SUCCESS'||code===0?{phase:'finalized',status,terminal:true,message:'Finalized successfully. Refreshing contract state.'}:{phase:'unverified',status,terminal:true,message:'Finalized, but successful execution was not confirmed. Inspect the receipt.'};
 if(status==='ACCEPTED')return {phase:'accepted',status,terminal:false,message:'Consensus accepted. Awaiting finalization.'};
 return {phase:'pending',status,terminal:false,message:'Waiting for network execution and consensus.'};
}
export async function trackTransaction({hash,getTransaction,onUpdate,delay=ms=>new Promise(r=>setTimeout(r,ms)),maxAttempts=90,interval=4000,signal}){
 if(!/^0x[0-9a-fA-F]{64}$/.test(hash))throw Error('Enter a complete 32-byte transaction hash.');
 for(let n=0;n<maxAttempts;n++){
  if(signal?.aborted)return {phase:'stopped',terminal:false};
  try{const receipt=await getTransaction(hash);if(signal?.aborted)return {phase:'stopped',terminal:false};const state=transactionState(receipt);onUpdate({...state,hash,receipt});if(state.terminal)return state;}
  catch(error){onUpdate({phase:'pending',status:'RPC_ERROR',terminal:false,hash,message:'RPC read failed. Tracking will retry; do not resubmit.',error:String(error)});}
  await delay(interval);
 }
 const state={phase:'timeout',terminal:false,message:'Tracking paused after six minutes. Resume with the same hash; do not submit again.'};onUpdate({...state,hash});return state;
}
export const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function totals(c){let earned=0n,held=0n,refund=0n,paid=0n;for(const s of c.slots){if(s.settled){earned+=BigInt(s.earned);refund+=BigInt(s.refund);if(s.claimed)paid+=BigInt(s.earned)}else held+=BigInt(s.budget)}if(c.locked){if(c.slots.every(s=>s.settled))refund+=BigInt(c.dust);else held+=BigInt(c.dust)}return {earned,held,refund,paid};}
export function formatGEN(wei){const n=BigInt(wei??0),whole=n/10n**18n,frac=(n%10n**18n).toString().padStart(18,'0').replace(/0+$/,'');return whole+(frac?'.'+frac:'');}
