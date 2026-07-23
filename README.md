# BaseStamp

BaseStamp is a Base Mini App for collecting repeatable ERC1155 stamps. Users can claim for free, pay only gas, earn reward points, and copy an invite link with a referral address.

## Contract

Source: `contracts/BaseStamp.sol`

Constructor argument:

```txt
uri_ = https://your-metadata-host/{id}.json
```

Claim argument:

```txt
ref = 0x0000000000000000000000000000000000000000
```

Use the zero address when there is no referrer. Do not pass an empty string in Remix or scripts, because an empty string is not a valid Solidity `address` and will produce `invalid address`.

Suggested compiler settings:

```txt
Solidity: ^0.8.20
EVM version: paris
Optimizer: enabled
Network: Base Mainnet
```

## Environment

Copy `.env.example` to `.env.local` and fill:

```txt
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourContract
NEXT_PUBLIC_CHAIN_ID=8453
NEXT_PUBLIC_BUILDER_CODE=YOUR_BUILDER_CODE
NEXT_PUBLIC_BASE_APP_ID=YOUR_BASE_DEV_VERIFY_TOKEN
NEXT_PUBLIC_DATA_SUFFIX=0xYOUR_ERC8021_SUFFIX
```

Before base.dev verification, placeholders can remain. After receiving the Base App ID and encoded ERC-8021 suffix, redeploy the same Vercel project URL with updated environment variables.

## Local Development

```bash
npm install
npm run dev
```

## Checks

- Page source contains `base:app_id`.
- Wallet choices show only OKX Wallet, MetaMask, and Coinbase Wallet.
- Invite section does not display the full invite URL.
- Claim Stamp can be clicked repeatedly after connecting.
- Successful claims refresh stamps, points, total claims, and recent claims.
- Basescan transaction input data ends with `NEXT_PUBLIC_DATA_SUFFIX`.
