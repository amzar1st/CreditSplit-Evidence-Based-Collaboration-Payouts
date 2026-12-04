/** Deployment and writes must be signed by Studio's built-in account. No private-key export. */
import fs from 'node:fs';import {createClient,isSuccessful} from 'genlayer-js';import {studionet} from 'genlayer-js/chains';
const pending='docs/deploy-pending.json';
if(!fs.existsSync(pending))throw Error('Deploy contracts/creditsplit.py with the built-in GenLayer Studio account in Normal (Full Consensus) mode; record the returned hash in docs/deploy-pending.json.');
const client=createClient({chain:studionet});const {hash}=JSON.parse(fs.readFileSync(pending));
const tx=await client.getTransaction({hash});
const summary={hash,status:tx.statusName??tx.status_name??tx.status,execution:tx.txExecutionResultName,address:tx.to_address,success:isSuccessful(tx),checkedAt:new Date().toISOString()};
fs.writeFileSync('docs/deploy-receipt.json',JSON.stringify(summary,null,2)+'\n');console.log(summary);
