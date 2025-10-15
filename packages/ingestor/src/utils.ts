import { Connection, VersionedTransactionResponse } from "@solana/web3.js";

export async function fetchTx(
  conn: Connection,
  signature: string
): Promise<VersionedTransactionResponse | null> {
  try {
    return await conn.getTransaction(signature, {
      maxSupportedTransactionVersion: 0,
      commitment: "confirmed"
    });
  } catch (e) {
    return null;
  }
}