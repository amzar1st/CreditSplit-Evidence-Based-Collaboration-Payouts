/** Read-only deployment verification. Does not submit or retry any write. */
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {createClient,isSuccessful} from 'genlayer-js';import {studionet} from 'genlayer-js/chains';
import {CONFIG as C} from '../src/config.js';import {transactionState,totals} from '../src/lifecycle.js';
const client=createClient({chain:studionet});
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const read=async(fn,args=[])=>{const r=await client.readContract({address:C.address,functionName:fn,args,transactionHashVariant:'latest-final'});return typeof r==='string'?JSON.parse(r):r};
const chainId=await client.getChainId();assert.equal(chainId,C.chainId);
const code=await client.getContractCode(C.address);
const deployedSource=fs.readFileSync('contracts/archive/creditsplit-1.0.1.py');
const candidate=fs.readFileSync('contracts/creditsplit.py');
assert.equal(hash(code),hash(deployedSource),'The live source differs from the archived deployed source');
const info=await read('get_info');assert.equal(info.name,'CreditSplit');
const collaboration=await read('get_collaboration',[C.demoId]);
assert.equal(collaboration.approvals.length,collaboration.participants.length);
assert.equal(new Set(collaboration.participants.map(p=>p.wallet)).size,2);
assert.equal(collaboration.locked,true);assert.equal(collaboration.funded,'1000000000000000000');
assert.ok(collaboration.slots.every(s=>s.evidence));
const t=totals(collaboration);assert.equal(t.earned+t.held+t.refund,BigInt(collaboration.funded));
const inputs=JSON.parse(fs.readFileSync('docs/transactions.json'));
const transactions=[];
for(const input of inputs){
 const tx=await client.getTransaction({hash:input.hash});const s=transactionState(tx);
 assert.equal(s.status,'FINALIZED',input.method+' has not finalized');
 assert.equal(s.phase,input.expectFailure?'failed':'finalized',input.method+' has unexpected execution outcome');
 assert.notEqual(tx.leader_only,true,'Leader-only transaction cannot be listed as full consensus');
 transactions.push({...input,status:s.status,phase:s.phase,execution:tx.txExecutionResultName,consensus:tx.result_name,from:tx.from_address,to:tx.to_address,validatorVotes:tx.last_round?.validator_votes_name??[],explorer:C.explorer+'/tx/'+input.hash});
}
const successfulAssessments=collaboration.slots.filter(s=>s.assessments.length>0).length;
const checks={networkIdentity:true,deployedSourceMatchesArchive:true,candidateSourceMatchesDeployment:hash(code)===hash(candidate),unanimousRulesApproval:true,twoDistinctParticipantWallets:true,fundedAndLocked:true,fivePinnedEvidenceSubmissions:true,integerConservation:true,listedReceiptsVerified:true,allAssessmentsCompleted:successfulAssessments===collaboration.slots.length,claimsAndRefundsVerified:collaboration.slots.some(s=>s.claimed)&&BigInt(collaboration.refunded)>0n};
const manifest={project:C.name,network:C.network,chainId,rpc:C.rpc,contract:C.address,contractExplorer:C.explorer+'/address/'+C.address,website:'https://creditsplit.wirymink515.chatgpt.site',verifiedAt:new Date().toISOString(),deployedVersion:info.version,candidateVersion:'1.0.2',deployedSourceSha256:hash(code),candidateSourceSha256:hash(candidate),submissionReady:Object.values(checks).every(Boolean),verificationStatus:'INCOMPLETE_LIVE_VALIDATION',checks,remaining:['Deploy and verify version 1.0.2 using Studio built-in account','Verify all four assessment verdicts with real consensus','Verify challenge, settlement, recipient credit, refund and replay rejection'],transactions};
fs.writeFileSync('public/deployment.json',JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync('docs/evidence/collaboration.json',JSON.stringify(collaboration,null,2)+'\n');
console.log(JSON.stringify({checks,submissionReady:manifest.submissionReady,verifiedAt:manifest.verifiedAt},null,2));
