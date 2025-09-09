/*
 * Please refer to https://docs.envio.dev for a thorough guide on all Envio indexer features
 */
import {
  ERC20Token,
  ERC20Token_Approval,
  ERC20Token_Transfer,
  Token,
} from "generated";
import tokensInfo from "../stonks-info/stonks.json";

type TokenInfo = {
  address: string;
  symbol: string;
  name: string;
};

const addressToInfo: Record<string, TokenInfo> = Object.fromEntries(
  (tokensInfo as TokenInfo[]).map((t) => [t.address.toLowerCase(), t])
);

async function ensureToken({
  context,
  chainId,
  address,
  timestamp,
}: {
  context: any;
  chainId: number;
  address: string;
  timestamp: bigint;
}): Promise<void> {
  const key = `${chainId}_${address.toLowerCase()}`;
  const existing = await context.Token.get(key);
  if (existing) return;

  const info = addressToInfo[address.toLowerCase()];
  const now = timestamp;
  const entity: Token = {
    id: key,
    chain_id: chainId,
    address: address.toLowerCase(),
    symbol: info?.symbol ?? "",
    name: info?.name ?? "",
    transfers_count: 0n,
    approvals_count: 0n,
    transfer_volume: 0n,
    last_transfer_at: undefined,
    created_at: now,
    updated_at: now,
  };
  context.Token.set(entity);
}

ERC20Token.Approval.handler(async ({ event, context }) => {
  await ensureToken({
    context,
    chainId: event.chainId,
    address: event.srcAddress,
    timestamp: BigInt(event.block.timestamp),
  });

  const entity: ERC20Token_Approval = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    owner: event.params.owner,
    spender: event.params.spender,
    value: event.params.value,
    token_id: `${event.chainId}_${event.srcAddress.toLowerCase()}`,
  };

  context.ERC20Token_Approval.set(entity);

  const token = await context.Token.get(
    `${event.chainId}_${event.srcAddress.toLowerCase()}`
  );
  if (token) {
    const updated: Token = {
      ...token,
      approvals_count: (token.approvals_count ?? 0n) + 1n,
      updated_at: BigInt(event.block.timestamp),
    };
    context.Token.set(updated);
  }
});

ERC20Token.Transfer.handler(async ({ event, context }) => {
  await ensureToken({
    context,
    chainId: event.chainId,
    address: event.srcAddress,
    timestamp: BigInt(event.block.timestamp),
  });

  const entity: ERC20Token_Transfer = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    from: event.params.from,
    to: event.params.to,
    value: event.params.value,
    token_id: `${event.chainId}_${event.srcAddress.toLowerCase()}`,
  };

  context.ERC20Token_Transfer.set(entity);

  const token = await context.Token.get(
    `${event.chainId}_${event.srcAddress.toLowerCase()}`
  );
  if (token) {
    const updated: Token = {
      ...token,
      transfers_count: (token.transfers_count ?? 0n) + 1n,
      transfer_volume: (token.transfer_volume ?? 0n) + event.params.value,
      last_transfer_at: BigInt(event.block.timestamp),
      updated_at: BigInt(event.block.timestamp),
    };
    context.Token.set(updated);
  }
});
