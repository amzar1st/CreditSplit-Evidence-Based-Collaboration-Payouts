import {createClient} from 'genlayer-js';import {studionet} from 'genlayer-js/chains';import {CONFIG} from './config.js';
export const client=createClient({chain:studionet,endpoint:CONFIG.rpc});
export async function read(method,args=[]){if(!CONFIG.address)throw Error('Contract deployment is not yet configured.');const r=await client.readContract({address:CONFIG.address,functionName:method,args,transactionHashVariant:'latest-final'});return typeof r==='string'?JSON.parse(r):r;}
export const getTransaction=hash=>client.getTransaction({hash});
