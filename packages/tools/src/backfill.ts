import "dotenv/config";
import { Connection, PublicKey } from "@solana/web3.js";

const { QUICKNODE_HTTP } = process.env;

async function run() {
  const conn = new Connection(QUICKNODE_HTTP!, "confirmed");
  const address = new PublicKey("So11111111111111111111111111111111111111112");
  const sigs = await conn.getSignaturesForAddress(address, { limit: 5 });
  
  console.log("✅ Recent SOL signatures:", sigs.map(s => s.signature));
  console.log("🚀 Backfill tool ready!");
}

run();