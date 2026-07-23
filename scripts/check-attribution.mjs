import { createPublicClient, http } from "viem";
import { base } from "viem/chains";
import { Attribution } from "ox/erc8021";

const builderCode = process.env.NEXT_PUBLIC_BUILDER_CODE || "bc_p2u2bw3k";
const contractAddress = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x580948286CbC4f882cEBfC3cdFbff61D41141D35").toLowerCase();
const txHash = process.argv[2];
const entryPoint = "0x5ff137d4b0fdcd49dca30c7cf57e578a026d2789";
const dataSuffix = process.env.NEXT_PUBLIC_DATA_SUFFIX || Attribution.toDataSuffix({ codes: [builderCode] });

console.log(`builderCode=${builderCode}`);
console.log(`dataSuffix=${dataSuffix}`);

if (!txHash) {
  console.log("txHash=missing");
  console.log("Pass a Base transaction hash to inspect calldata attribution.");
  process.exit(0);
}

const client = createPublicClient({ chain: base, transport: http() });
const tx = await client.getTransaction({ hash: txHash });
const input = (tx.input || "0x").toLowerCase();
const to = (tx.to || "").toLowerCase();
const suffix = dataSuffix.toLowerCase();

console.log(`to=${tx.to}`);
console.log(`isContract=${to === contractAddress}`);
console.log(`isEntryPoint=${to === entryPoint}`);
console.log(`containsSuffix=${input.includes(suffix.slice(2))}`);
console.log(`endsWithSuffix=${input.endsWith(suffix.slice(2))}`);
