import { VersionedTransactionResponse } from "@solana/web3.js";

type Swap = {
  program: string;
  pool: string;
  wallet: string;
  token_in: string;
  token_out: string;
  amount_in: number;
  amount_out: number;
  price: number;
};

const PROGRAM_LABELS: Record<string, string> = {
  "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8": "Raydium",
  "CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK": "Raydium",
  "whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc": "Orca",
  "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo": "Meteora",
  "PhoeNiXZ8ByJGLkxNfZRnkUfjvmuYqLR89jjFHGqdXY": "Phoenix"
};

function labelProgram(id: string) {
  return PROGRAM_LABELS[id] ?? "Unknown";
}

export function extractSwap(
  tx: VersionedTransactionResponse
): Swap | null {
  try {
    const wallet = tx.transaction.message.getAccountKeys().get(0)?.toBase58() ?? "";

    const progIds = tx.transaction.message.staticAccountKeys.map(k => k.toBase58());
    const primaryProgram = labelProgram(progIds.at(-1) ?? "");

    const pre = tx.meta?.preTokenBalances ?? [];
    const post = tx.meta?.postTokenBalances ?? [];

    if (!pre.length || !post.length) return null;

    type Delta = { mint: string; owner: string; delta: number };
    const deltas: Delta[] = [];

    for (const p of pre) {
      const after = post.find(
        q => q.accountIndex === p.accountIndex && q.mint === p.mint
      );
      if (!after) continue;
      const d = Number(after.uiTokenAmount.uiAmountString ?? "0") -
                Number(p.uiTokenAmount.uiAmountString ?? "0");
      if (d !== 0) deltas.push({ mint: p.mint, owner: p.owner ?? "", delta: d });
    }

    if (deltas.length < 2) return null;

    const incoming = deltas.filter(d => d.delta < 0).sort((a,b) => a.delta - b.delta)[0];
    const outgoing = deltas.filter(d => d.delta > 0).sort((a,b) => b.delta - a.delta)[0];
    if (!incoming || !outgoing) return null;

    const amount_in = Math.abs(incoming.delta);
    const amount_out = Math.abs(outgoing.delta);
    const price = amount_in > 0 ? amount_in / amount_out : 0;

    const keys = tx.transaction.message.getAccountKeys().keySegments().flat();
    const pool = keys.at(-1)?.toBase58() ?? "";

    return {
      program: primaryProgram,
      pool,
      wallet,
      token_in: incoming.mint,
      token_out: outgoing.mint,
      amount_in,
      amount_out,
      price
    };
  } catch (_e) {
    return null;
  }
}