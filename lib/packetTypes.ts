export type PacketVariant = "message" | "photo" | "voice" | "video";

export interface PacketProfile {
  id: PacketVariant;
  label: string;
  description: string;
  /** how many discrete packets travel for this payload */
  count: number;
  /** relative packet size in KB, used for display only */
  sizeKb: number;
  /** relative travel duration multiplier — smaller = faster */
  speed: number;
  /** whether packets stream continuously rather than travel once */
  streaming: boolean;
}

export const PACKET_PROFILES: Record<PacketVariant, PacketProfile> = {
  message: {
    id: "message",
    label: "MESSAGE",
    description: "A single small, fast packet.",
    count: 1,
    sizeKb: 2.4,
    speed: 0.75,
    streaming: false,
  },
  photo: {
    id: "photo",
    label: "PHOTO",
    description: "Several packets, travelling together.",
    count: 6,
    sizeKb: 340,
    speed: 1,
    streaming: false,
  },
  voice: {
    id: "voice",
    label: "VOICE",
    description: "A continuous stream of small packets.",
    count: 14,
    sizeKb: 18,
    speed: 1,
    streaming: true,
  },
  video: {
    id: "video",
    label: "VIDEO",
    description: "A large swarm, arriving out of order.",
    count: 28,
    sizeKb: 640,
    speed: 1.3,
    streaming: true,
  },
};

export const PACKET_ORDER: PacketVariant[] = ["message", "photo", "voice", "video"];
