"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, LogOut, ScrollText, ShieldCheck, Sparkles, Stamp, Ticket, Wallet } from "lucide-react";
import { concatHex, encodeFunctionData, isAddress, parseAbiItem, zeroAddress as viemZeroAddress, type Address, type Hex } from "viem";
import {
  useAccount,
  useConnect,
  useDisconnect,
  usePublicClient,
  useReadContract,
  useSendCalls,
  useSendTransaction,
} from "wagmi";
import { baseStampAbi } from "@/lib/abi";
import { contractAddress, dataSuffix, isContractConfigured, zeroAddress } from "@/lib/constants";
import { baseAccountConnector, metaMaskConnector, okxConnector } from "@/lib/wagmi";

type ClaimLog = {
  hash: `0x${string}`;
  user: Address;
  stampId: bigint;
  pointsAwarded: bigint;
  referrer: Address;
  blockNumber: bigint;
};

const walletOptions = [
  { label: "OKX Wallet", connector: okxConnector },
  { label: "MetaMask", connector: metaMaskConnector },
  { label: "Coinbase Wallet", connector: baseAccountConnector },
];

function shortAddress(address?: string) {
  if (!address) return "Not connected";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function asNumber(value?: bigint) {
  return Number(value || 0n);
}

export default function Home() {
  const [copied, setCopied] = useState(false);
  const [claimLogs, setClaimLogs] = useState<ClaimLog[]>([]);
  const [notice, setNotice] = useState("");
  const [connectingWallet, setConnectingWallet] = useState("");
  const { address, isConnected, chainId } = useAccount();
  const { connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const publicClient = usePublicClient();
  const { sendCallsAsync, isPending: isSendingCalls } = useSendCalls();
  const { sendTransactionAsync, isPending: isSendingTransaction } = useSendTransaction();
  const [claimPending, setClaimPending] = useState(false);

  const referrer = useMemo<Address>(() => {
    if (typeof window === "undefined") return viemZeroAddress;
    const ref = new URLSearchParams(window.location.search).get("ref");
    return ref && isAddress(ref) ? (ref as Address) : viemZeroAddress;
  }, []);

  const { data: stats, refetch } = useReadContract({
    address: contractAddress,
    abi: baseStampAbi,
    functionName: "stats",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address && isContractConfigured) },
  });

  const { data: totalClaimsData, refetch: refetchTotal } = useReadContract({
    address: contractAddress,
    abi: baseStampAbi,
    functionName: "totalClaims",
    query: { enabled: isContractConfigured },
  });

  const stamps = asNumber(stats?.[0]);
  const points = asNumber(stats?.[1]);
  const totalClaims = asNumber(totalClaimsData || stats?.[3]);
  const progress = Math.min(100, stamps * 10);
  const busy = claimPending || isSendingCalls || isSendingTransaction;

  useEffect(() => {
    loadRecentClaims();
  }, [publicClient, address]);

  async function loadRecentClaims() {
    if (!publicClient || !isContractConfigured) return;
    const latest = await publicClient.getBlockNumber();
    const fromBlock = latest > 50000n ? latest - 50000n : 0n;
    const logs = await publicClient.getLogs({
      address: contractAddress,
      event: parseAbiItem("event StampClaimed(address indexed user,uint256 indexed stampId,uint256 pointsAwarded,address indexed referrer)"),
      args: address ? { user: address } : undefined,
      fromBlock,
      toBlock: latest,
    });
    setClaimLogs(
      logs
        .slice(-5)
        .reverse()
        .map((log) => ({
          hash: log.transactionHash,
          user: log.args.user as Address,
          stampId: log.args.stampId || 0n,
          pointsAwarded: log.args.pointsAwarded || 0n,
          referrer: (log.args.referrer as Address) || viemZeroAddress,
          blockNumber: log.blockNumber,
        })),
    );
  }

  async function handleClaim() {
    setNotice("");
    if (!isConnected) {
      setNotice("Connect a wallet first.");
      return;
    }
    if (!isContractConfigured) {
      setNotice("Contract address is not configured.");
      return;
    }
    const callData = encodeFunctionData({
      abi: baseStampAbi,
      functionName: "claim",
      args: [referrer || zeroAddress],
    });
    setClaimPending(true);
    try {
      await sendCallsAsync({
        calls: [{ to: contractAddress, data: callData }],
        capabilities: { dataSuffix: { value: dataSuffix, optional: true } },
        chainId: 8453,
        experimental_fallback: true,
      });
      setNotice("Stamp submitted.");
    } catch {
      try {
        await sendTransactionAsync({
          to: contractAddress,
          data: concatHex([callData, dataSuffix]) as Hex,
          chainId: 8453,
        });
        setNotice("Stamp submitted.");
      } catch (error) {
        setNotice(error instanceof Error ? error.message.split("\n")[0] : "Claim failed.");
      }
    } finally {
      setTimeout(() => {
        refetch();
        refetchTotal();
        loadRecentClaims();
        setClaimPending(false);
      }, 2500);
    }
  }

  async function copyInvite() {
    if (!address || typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}?ref=${address}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
      <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2rem] border border-[var(--line)] bg-[rgba(16,25,23,0.82)] p-5 shadow-2xl shadow-black/25 backdrop-blur sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--mint)] text-[#07110f] shadow-lg shadow-emerald-950/30">
                <Stamp size={25} strokeWidth={2.4} />
              </div>
              <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">BaseStamp</h1>
              <p className="mt-2 text-base text-[var(--muted)]">Collect stamps on Base.</p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-black/20 px-4 py-3 text-sm text-[var(--muted)]">
              <span className="block text-xs uppercase tracking-[0.18em] text-[var(--mint)]">Wallet</span>
              <span className="mt-1 block font-medium text-[var(--text)]">{shortAddress(address)}</span>
            </div>
          </div>

          {!isConnected ? (
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {walletOptions.map((wallet) => (
                <button
                  key={wallet.label}
                  onClick={() => {
                    setConnectingWallet(wallet.label);
                    setNotice("");
                    connect(
                      { connector: wallet.connector },
                      {
                        onError(error) {
                          setNotice(error.message.split("\n")[0] || `${wallet.label} connection failed.`);
                          setConnectingWallet("");
                        },
                      },
                    );
                  }}
                  disabled={isConnecting}
                  className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--panel-2)] px-4 font-semibold text-[var(--text)] transition hover:border-[var(--mint)] hover:bg-[#1a2b26] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Wallet size={18} />
                  {isConnecting && connectingWallet === wallet.label ? "Connecting" : wallet.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleClaim}
                disabled={busy}
                className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--lime)] px-5 font-bold text-[#10160a] shadow-lg shadow-lime-950/20 transition hover:brightness-105 disabled:cursor-wait disabled:opacity-70"
              >
                <Sparkles size={19} />
                {busy ? "Claiming Stamp" : "Claim Stamp"}
              </button>
              <button
                onClick={copyInvite}
                className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--panel-2)] px-5 font-semibold text-[var(--text)] transition hover:border-[var(--mint)]"
              >
                {copied ? <Check size={19} /> : <Copy size={19} />}
                {copied ? "Copied" : "Copy Invite Link"}
              </button>
              <button
                onClick={() => disconnect()}
                className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-[var(--line)] px-5 font-semibold text-[var(--muted)] transition hover:text-[var(--text)]"
              >
                <LogOut size={18} />
                Disconnect
              </button>
            </div>
          )}

          <div className="mt-5 min-h-6 text-sm text-[var(--coral)]">{notice}</div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Metric title="Stamps Collected" value={stamps} icon={<Ticket size={20} />} />
          <Metric title="Reward Points" value={points} icon={<Sparkles size={20} />} />
          <Metric title="Total Claims" value={totalClaims} icon={<ScrollText size={20} />} />
          <Metric title="Network" value={chainId === 8453 ? "Base" : "Base"} icon={<ShieldCheck size={20} />} />
        </div>
      </section>

      <section id="progress" className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[1.5rem] border border-[var(--line)] bg-[rgba(16,25,23,0.78)] p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Progress</h2>
            <span className="text-sm text-[var(--muted)]">{progress}%</span>
          </div>
          <div className="mt-5 h-4 overflow-hidden rounded-full bg-black/25">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--mint),var(--lime))]" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-5 grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className={`aspect-square rounded-2xl border ${index < stamps ? "border-[var(--lime)] bg-[var(--lime)] text-[#10160a]" : "border-[var(--line)] bg-black/15 text-[var(--muted)]"} flex items-center justify-center`}
              >
                <Stamp size={18} />
              </div>
            ))}
          </div>
        </div>

        <div id="activity" className="rounded-[1.5rem] border border-[var(--line)] bg-[rgba(16,25,23,0.78)] p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Recent Claims</h2>
            <span className="text-sm text-[var(--muted)]">{claimLogs.length} shown</span>
          </div>
          <div className="mt-4 space-y-3">
            {claimLogs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--line)] p-5 text-sm text-[var(--muted)]">No claims yet.</div>
            ) : (
              claimLogs.map((log) => (
                <div key={`${log.hash}-${log.blockNumber}`} className="flex items-center justify-between gap-3 rounded-2xl bg-black/18 px-4 py-3">
                  <div>
                    <div className="font-medium">Stamp #{log.stampId.toString()}</div>
                    <div className="text-sm text-[var(--muted)]">+{log.pointsAwarded.toString()} points</div>
                  </div>
                  <div className="text-right text-sm text-[var(--muted)]">Block {log.blockNumber.toString()}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <nav className="mx-auto grid w-full max-w-md grid-cols-4 rounded-3xl border border-[var(--line)] bg-[#101917]/95 p-2 shadow-2xl shadow-black/30 backdrop-blur">
        {["Stamp", "Progress", "Activity", "Invite"].map((item) => (
          <a key={item} href={item === "Stamp" ? "#" : `#${item.toLowerCase()}`} className="rounded-2xl px-2 py-3 text-center text-xs font-semibold text-[var(--muted)] transition hover:bg-white/5 hover:text-[var(--text)]">
            {item}
          </a>
        ))}
      </nav>
    </main>
  );
}

function Metric({ title, value, icon }: { title: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="min-h-36 rounded-[1.5rem] border border-[var(--line)] bg-[rgba(16,25,23,0.78)] p-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/8 text-[var(--mint)]">{icon}</div>
      <div className="mt-5 text-3xl font-semibold">{value}</div>
      <div className="mt-1 text-sm text-[var(--muted)]">{title}</div>
    </div>
  );
}
