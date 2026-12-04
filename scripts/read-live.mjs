import {read} from '../src/chain.js';console.log(JSON.stringify(await read(process.argv[2]??'get_info',process.argv.slice(3)),null,2));
