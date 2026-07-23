import type { Address } from "viem";
import { Attribution } from "ox/erc8021";

export const zeroAddress = "0x0000000000000000000000000000000000000000" as const;

export const contractAddress = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x580948286CbC4f882cEBfC3cdFbff61D41141D35") as Address;

export const isContractConfigured = contractAddress !== zeroAddress;

export const baseAppId = process.env.NEXT_PUBLIC_BASE_APP_ID || "6a61d340078f6baf9ef30485";

export const builderCode = process.env.NEXT_PUBLIC_BUILDER_CODE || "bc_p2u2bw3k";

export const dataSuffix = (process.env.NEXT_PUBLIC_DATA_SUFFIX || Attribution.toDataSuffix({ codes: [builderCode] })) as `0x${string}`;
