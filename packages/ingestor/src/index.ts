// import "dotenv/config";
// import pino from "pino";
// import { Kafka } from "kafkajs";
// import { Connection } from "@solana/web3.js";
// import WebSocket from "ws";
// import { extractSwap } from "./dexParsers.js";
// import { fetchTx } from "./utils.js";

// const log = pino({ level: "info" });

// const {
//   QUICKNODE_HTTP,
//   QUICKNODE_WSS,
//   KAFKA_BROKERS,
//   KAFKA_TOPIC_TRADES_RAW
// } = process.env;

// if (!QUICKNODE_HTTP || !QUICKNODE_WSS) {
//   throw new Error("Missing QUICKNODE_HTTP or QUICKNODE_WSS in .env");
// }

// const conn = new Connection(QUICKNODE_HTTP, { commitment: "confirmed" });

// const kafka = new Kafka({
//   clientId: "opson-ingestor",
//   brokers: (KAFKA_BROKERS || "broker:29092").split(",")
// });

// const producer = kafka.producer();

// async function main() {
//   await producer.connect();
//   log.info("✅ Kafka producer connected");

//   const ws = new WebSocket("wss://neat-purple-fog.solana-mainnet.quiknode.pro/68c270fe339249a0118f197c9dd2a7e109a5979b/");

//   ws.on('open', () => {
//     log.info("🔗 QuickNode WebSocket connected");
    
//     const DEX_PROGRAMS = [
//       '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8', // Raydium AMM
//       'CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK', // Raydium CLMM
//       'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc', // Orca
//       'LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo', // Meteora
//       'PhoeNiXZ8ByJGLkxNfZRnkUfjvmuYqLR89jjFHGqdXY'  // Phoenix
//     ];

//     let id = 1;
//     for (const programId of DEX_PROGRAMS) {
//       const subscribeRequest = {
//         jsonrpc: '2.0',
//         id: id,
//         method: 'logsSubscribe',
//         params: [
//           { mentions: [programId] },
//           { commitment: 'confirmed' }
//         ]
//       };
//       ws.send(JSON.stringify(subscribeRequest));
//       log.info(`✅ Subscribed to ${programId.slice(0,8)} (ID: ${id})`);
//       id++;
//     }
//   });

//   ws.on('message', async (data) => {
//     try {
//       const response = JSON.parse(data.toString());
      
//       if (response.method === 'logsNotification') {
//         const signature = response.params.result.value.signature;
        
//         const tx = await fetchTx(conn, signature);
//         if (!tx || !tx.meta) return;

//         const swap = extractSwap(tx);
//         if (!swap) return;

//         const payload = {
//           ts: new Date((tx.blockTime ?? Math.floor(Date.now()/1000)) * 1000).toISOString(),
//           signature,
//           program: swap.program,
//           pool: swap.pool,
//           wallet: swap.wallet,
//           token_in: swap.token_in,
//           token_out: swap.token_out,
//           amount_in: swap.amount_in,
//           amount_out: swap.amount_out,
//           price: swap.price,
//           slot: tx.slot,
//           raw: JSON.stringify({
//             logLen: response.params.result.value.logs?.length ?? 0,
//             err: tx.meta?.err ?? null
//           })
//         };

//         await producer.send({
//           topic: KAFKA_TOPIC_TRADES_RAW || "trades_raw",
//           messages: [{ value: JSON.stringify(payload) }]
//         });

//         log.info({ 
//           signature: signature.slice(0,8), 
//           program: swap.program, 
//           pair: `${swap.token_in.slice(0,4)}→${swap.token_out.slice(0,4)}`
//         }, `📊 Produced trade`);
//       }
//     } catch (e: any) {
//       log.warn({ err: e?.message }, "ingest error");
//     }
//   });

//   ws.on('error', (error) => {
//     log.error(error, "WebSocket error");
//   });

//   ws.on('close', () => {
//     log.warn("WebSocket closed - reconnecting in 5s...");
//     setTimeout(main, 5000);
//   });

//   log.info("🚀 DEX Swap Streamer ACTIVE - Watching 5 DEXes");
// }

// main().catch((e) => {
//   log.error(e, "fatal");
//   process.exit(1);
// });
























// import "dotenv/config";
// import pino from "pino";
// import { Kafka } from "kafkajs";
// import { Connection } from "@solana/web3.js";
// import WebSocket from "ws";
// import { extractSwap } from "./dexParsers.js";
// import { fetchTx } from "./utils.js";

// const log = pino({ level: "info" });

// const {
//   QUICKNODE_HTTP,
//   QUICKNODE_WSS,
//   KAFKA_BROKERS,
//   KAFKA_TOPIC_TRADES_RAW
// } = process.env;

// if (!QUICKNODE_HTTP || !QUICKNODE_WSS) {
//   throw new Error("Missing QUICKNODE_HTTP or QUICKNODE_WSS in .env");
// }

// const conn = new Connection(QUICKNODE_HTTP, { commitment: "confirmed" });

// const kafka = new Kafka({
//   clientId: "opson-ingestor",
//   brokers: (KAFKA_BROKERS || "192.168.29.120:9092").split(",")
// });

// const producer = kafka.producer();

// async function connectWithRetry() {
//   log.info("eorking or nior");
//   while (true) {
//     try {
//       await producer.connect();
//       log.info("✅ Kafka producer connected");
//       break;
//     } catch (error) {
//       log.error({ err: error }, "Kafka connection error - retrying in 5s...");
//       await new Promise(resolve => setTimeout(resolve, 5000));
//     }
//   }
// }

// async function setupWebSocket() {
//   const ws = new WebSocket(QUICKNODE_WSS!);

//   ws.on('open', () => {
//     log.info("🔗 QuickNode WebSocket connected");
    
//     const DEX_PROGRAMS = [
//       '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8', // Raydium AMM
//       'CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK', // Raydium CLMM
//       'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc', // Orca
//       'LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo', // Meteora
//       'PhoeNiXZ8ByJGLkxNfZRnkUfjvmuYqLR89jjFHGqdXY'  // Phoenix
//     ];

//     let id = 1;
//     for (const programId of DEX_PROGRAMS) {
//       const subscribeRequest = {
//         jsonrpc: '2.0',
//         id: id,
//         method: 'logsSubscribe',
//         params: [
//           { mentions: [programId] },
//           { commitment: 'confirmed' }
//         ]
//       };
//       ws.send(JSON.stringify(subscribeRequest));
//       log.info(`✅ Subscribed to ${programId.slice(0,8)} (ID: ${id})`);
//       id++;
//     }
//   });

//   ws.on('message', async (data) => {
//     try {
//       const response = JSON.parse(data.toString());
      
//       if (response.method === 'logsNotification') {
//         const signature = response.params.result.value.signature;
        
//         const tx = await fetchTx(conn, signature);
//         if (!tx || !tx.meta) return;

//         const swap = extractSwap(tx);
//         if (!swap) return;

//         const payload = {
//           ts: new Date((tx.blockTime ?? Math.floor(Date.now()/1000)) * 1000).toISOString(),
//           signature,
//           program: swap.program,
//           pool: swap.pool,
//           wallet: swap.wallet,
//           token_in: swap.token_in,
//           token_out: swap.token_out,
//           amount_in: swap.amount_in,
//           amount_out: swap.amount_out,
//           price: swap.price,
//           slot: tx.slot,
//           raw: JSON.stringify({
//             logLen: response.params.result.value.logs?.length ?? 0,
//             err: tx.meta?.err ?? null
//           })
//         };

//         await producer.send({
//           topic: KAFKA_TOPIC_TRADES_RAW || "trades_raw",
//           messages: [{ value: JSON.stringify(payload) }]
//         });

//         log.info({ 
//           signature: signature.slice(0,8), 
//           program: swap.program, 
//           pair: `${swap.token_in.slice(0,4)}→${swap.token_out.slice(0,4)}`
//         }, `📊 Produced trade`);
//       }
//     } catch (e: any) {
//       if (e.message.includes("429")) {
//         log.warn("Server responded with 429 Too Many Requests. Retrying after 5000ms...");
//         await new Promise(resolve => setTimeout(resolve, 5000));
//       } else {
//         log.warn({ err: e?.message }, "ingest error");
//       }
//     }
//   });

//   ws.on('error', (error) => {
//     log.error(error, "WebSocket error");
//   });

//   ws.on('close', () => {
//     log.warn("WebSocket closed - reconnecting in 5s...");
//     setTimeout(setupWebSocket, 5000);
//   });

//   log.info("🚀 DEX Swap Streamer ACTIVE - Watching 5 DEXes");
// }

// async function main() {
//   await connectWithRetry();
//   await setupWebSocket();
// }

// main().catch((e) => {
//   log.error(e, "fatal");
//   process.exit(1);
// });

















import "dotenv/config";
import pino from "pino";
import { Kafka } from "kafkajs";
import { Connection } from "@solana/web3.js";
import WebSocket from "ws";
import { extractSwap } from "./dexParsers.js";
import { fetchTx } from "./utils.js";

const log = pino({ level: "info" });

const {
  QUICKNODE_HTTP,
  QUICKNODE_WSS,
  KAFKA_TOPIC_TRADES_RAW
} = process.env;

if (!QUICKNODE_HTTP || !QUICKNODE_WSS) {
  throw new Error("Missing QUICKNODE_HTTP or QUICKNODE_WSS in .env");
}

const conn = new Connection(QUICKNODE_HTTP, { commitment: "confirmed" });

// Hardcode broker to avoid .env issues
const kafka = new Kafka({
  clientId: "opson-ingestor",
  brokers: ["192.168.29.120:9092"]
});

const producer = kafka.producer();

async function connectWithRetry() {
  log.info("running or not");
  while (true) {
    try {
      await producer.connect();
      log.info("✅ Kafka producer connected");
      break;
    } catch (error) {
      log.error({ err: error }, "Kafka connection error - retrying in 5s...");
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

async function setupWebSocket() {
  const ws = new WebSocket(QUICKNODE_WSS!);

  ws.on('open', () => {
    log.info("🔗 QuickNode WebSocket connected");
    
    const DEX_PROGRAMS = [
      '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8' // Raydium only
    ];

    let id = 1;
    for (const programId of DEX_PROGRAMS) {
      const subscribeRequest = {
        jsonrpc: '2.0',
        id: id,
        method: 'logsSubscribe',
        params: [
          { mentions: [programId] },
          { commitment: 'confirmed' }
        ]
      };
      ws.send(JSON.stringify(subscribeRequest));
      log.info(`✅ Subscribed to ${programId.slice(0,8)} (ID: ${id})`);
      id++;
    }
  });

  ws.on('message', async (data) => {
    try {
      const response = JSON.parse(data.toString());
      
      if (response.method === 'logsNotification') {
        const signature = response.params.result.value.signature;
        
        const tx = await fetchTx(conn, signature);
        if (!tx || !tx.meta) return;

        const swap = extractSwap(tx);
        if (!swap) return;

        const payload = {
          ts: new Date((tx.blockTime ?? Math.floor(Date.now()/1000)) * 1000).toISOString(),
          signature,
          program: swap.program,
          pool: swap.pool,
          wallet: swap.wallet,
          token_in: swap.token_in,
          token_out: swap.token_out,
          amount_in: swap.amount_in,
          amount_out: swap.amount_out,
          price: swap.price,
          slot: tx.slot,
          raw: JSON.stringify({
            logLen: response.params.result.value.logs?.length ?? 0,
            err: tx.meta?.err ?? null
          })
        };

        await producer.send({
          topic: KAFKA_TOPIC_TRADES_RAW || "trades_raw",
          messages: [{ value: JSON.stringify(payload) }]
        });

        log.info({ 
          signature: signature.slice(0,8), 
          program: swap.program, 
          pair: `${swap.token_in.slice(0,4)}→${swap.token_out.slice(0,4)}`
        }, `📊 Produced trade`);
      }
    } catch (e: any) {
      if (e.message.includes("429")) {
        log.warn("Server responded with 429 Too Many Requests. Retrying after 30s...");
        await new Promise(resolve => setTimeout(resolve, 30000)); // 30s delay
      } else {
        log.warn({ err: e?.message }, "ingest error");
      }
    }
  });

  ws.on('error', (error) => {
    log.error(error, "WebSocket error");
  });

  ws.on('close', () => {
    log.warn("WebSocket closed - reconnecting in 10s...");
    setTimeout(setupWebSocket, 10000);
  });

  log.info("🚀 DEX Swap Streamer ACTIVE - Watching Raydium");
}

async function main() {
  await connectWithRetry();
  await setupWebSocket();
}

main().catch((e) => {
  log.error(e, "fatal");
  process.exit(1);
});