"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { PacketVariant, PACKET_PROFILES } from "@/lib/packetTypes";

interface PacketContextValue {
  variant: PacketVariant;
  setVariant: (v: PacketVariant) => void;
  packetId: string;
  bumpPacketId: () => void;
}

const PacketContext = createContext<PacketContextValue | null>(null);

function randomPacketId() {
  return String(Math.floor(Math.random() * 900) + 100).padStart(3, "0");
}

export function PacketProvider({ children }: { children: React.ReactNode }) {
  const [variant, setVariantState] = useState<PacketVariant>("message");
  const [packetId, setPacketId] = useState("038");

  const value = useMemo<PacketContextValue>(
    () => ({
      variant,
      setVariant: (v: PacketVariant) => {
        setVariantState(v);
        setPacketId(randomPacketId());
      },
      packetId,
      bumpPacketId: () => setPacketId(randomPacketId()),
    }),
    [variant, packetId]
  );

  return <PacketContext.Provider value={value}>{children}</PacketContext.Provider>;
}

export function usePacket() {
  const ctx = useContext(PacketContext);
  if (!ctx) throw new Error("usePacket must be used within PacketProvider");
  return ctx;
}

export function useActiveProfile() {
  const { variant } = usePacket();
  return PACKET_PROFILES[variant];
}
