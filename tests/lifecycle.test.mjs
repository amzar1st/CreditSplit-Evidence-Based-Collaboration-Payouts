import {test} from 'node:test';import assert from 'node:assert/strict';import {transactionState,trackTransaction,totals,formatGEN,escapeHtml} from '../src/lifecycle.js';
test('finalized errors never become success',()=>{for(const name of ['FINISHED_WITH_ERROR','FINISHED_WITH_USER_ERROR','FINISHED_WITH_VM_ERROR'])assert.equal(transactionState({statusName:'FINALIZED',txExecutionResultName:name}).phase,'failed')});
test('accepted is provisional',()=>assert.equal(transactionState({statusName:'ACCEPTED',txExecutionResultName:'FINISHED_WITH_RETURN'}).terminal,false));
test('missing execution is unverified',()=>assert.equal(transactionState({statusName:'FINALIZED'}).phase,'unverified'));
test('final return succeeds',()=>assert.equal(transactionState({statusName:'FINALIZED',txExecutionResultName:'FINISHED_WITH_RETURN'}).phase,'finalized'));
test('tracking survives temporary RPC failure',async()=>{let n=0,updates=[];const r=await trackTransaction({hash:'0x'+'a'.repeat(64),getTransaction:async()=>{if(n++===0)throw Error('offline');return {statusName:'FINALIZED',txExecutionResultName:'FINISHED_WITH_RETURN'}},onUpdate:x=>updates.push(x),delay:async()=>{}});assert.equal(r.phase,'finalized');assert.equal(updates[0].status,'RPC_ERROR')});
test('timeout never reports failure or resubmits',async()=>{const r=await trackTransaction({hash:'0x'+'a'.repeat(64),getTransaction:async()=>({statusName:'PENDING'}),onUpdate:()=>{},maxAttempts:1,delay:async()=>{}});assert.equal(r.phase,'timeout');assert.equal(r.terminal,false)});
test('invalid hash rejected before RPC',async()=>{await assert.rejects(trackTransaction({hash:'bad',getTransaction:()=>assert.fail(),onUpdate:()=>{}}))});
test('accounting conserves funds beyond Number precision',()=>{const n=10n**20n,c={locked:true,dust:'3',slots:[{settled:true,earned:String(n),refund:'2',claimed:true},{settled:false,budget:'5'}]};const t=totals(c);assert.equal(t.earned+t.held+t.refund,n+10n);assert.equal(t.paid,n)});
test('GEN formatting uses bigint',()=>assert.equal(formatGEN(1250000000000000000n),'1.25'));
test('user and network strings escape HTML',()=>assert.equal(escapeHtml('<script>"&'),'&lt;script&gt;&quot;&amp;'));
test('live Studionet receipt uses status_name and execution code 1',()=>assert.equal(transactionState({status:7,status_name:'FINALIZED',txExecutionResult:1,txExecutionResultName:'FINISHED_WITH_RETURN'}).phase,'finalized'));

test('small wei amounts retain all significant digits',()=>assert.equal(formatGEN(10000n),'0.00000000000001'));
