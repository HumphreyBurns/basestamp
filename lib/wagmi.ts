"use client";

import { QueryClient } from "@tanstack/react-query";
import { cookieStorage, createConfig, createStorage, http } from "wagmi";
import { base } from "wagmi/chains";
import { baseAccount, injected } from "wagmi/connectors";
import { dataSuffix } from "@/lib/constants";

export const queryClient = new QueryClient();

export const okxConnector = injected({
  target() {
    return {
      id: "okx",
      name: "OKX Wallet",
      provider(window) {
        const ethereum = window?.ethereum as EthereumProvider | undefined;
        const providers = ethereum?.providers || [];
        return (providers.find((provider) => provider.isOkxWallet || provider.isOKExWallet) || (ethereum?.isOkxWallet || ethereum?.isOKExWallet ? ethereum : undefined)) as never;
      },
    };
  },
});

export const metaMaskConnector = injected({
  target() {
    return {
      id: "metaMask",
      name: "MetaMask",
      provider(window) {
        const ethereum = window?.ethereum as EthereumProvider | undefined;
        const providers = ethereum?.providers || [];
        return (providers.find((provider) => provider.isMetaMask && !provider.isOkxWallet && !provider.isOKExWallet) || (ethereum?.isMetaMask ? ethereum : undefined)) as never;
      },
    };
  },
});

export const baseAccountConnector = baseAccount({
  appName: "BaseStamp",
  preference: { options: "all" },
});

export const config = createConfig({
  chains: [base],
  connectors: [okxConnector, metaMaskConnector, baseAccountConnector],
  storage: createStorage({ storage: cookieStorage }),
  transports: {
    [base.id]: http(),
  },
  dataSuffix,
});

type EthereumProvider = {
  isMetaMask?: boolean;
  isOkxWallet?: boolean;
  isOKExWallet?: boolean;
  providers?: EthereumProvider[];
  request?: (...args: unknown[]) => Promise<unknown>;
};
