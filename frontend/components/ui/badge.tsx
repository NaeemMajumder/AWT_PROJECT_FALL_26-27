import clsx from "clsx";
import type { ReactNode } from "react";
import type {
  AuctionStatus,
  ConsultationStatus,
  OrderStatus,
  PetStatus,
  ProfileStatus,
  RequestStatus,
} from "@/types/api";

type Tone = "good" | "wait" | "bad" | "info" | "quiet";

const tones: Record<Tone, string> = {
  good: "bg-good-soft text-good",
  wait: "bg-wait-soft text-wait",
  bad: "bg-bad-soft text-bad",
  info: "bg-navy-soft text-navy",
  quiet: "bg-wash text-body",
};

export function Badge({ tone = "quiet", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-2 py-0.5 text-sm font-semibold leading-5",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

// What each status is called on screen. The words say what it means for the person, not the database name.
const pet: Record<PetStatus, [Tone, string]> = {
  pending_review: ["wait", "Being checked"],
  available: ["good", "Live"],
  reserved: ["info", "Reserved"],
  in_auction: ["info", "In auction"],
  sold: ["quiet", "Sold"],
  adopted: ["quiet", "Adopted"],
  rejected: ["bad", "Not approved"],
  withdrawn: ["quiet", "Taken down"],
};

const request: Record<RequestStatus, [Tone, string]> = {
  pending: ["wait", "Waiting for owner"],
  accepted: ["good", "Accepted"],
  rejected: ["bad", "Declined"],
  cancelled: ["quiet", "Cancelled"],
  expired: ["bad", "Payment time over"],
};

const order: Record<OrderStatus, [Tone, string]> = {
  pending: ["wait", "Not paid"],
  paid: ["info", "Paid"],
  completed: ["good", "Completed"],
  cancelled: ["quiet", "Cancelled"],
  expired: ["bad", "Payment time over"],
};

const auction: Record<AuctionStatus, [Tone, string]> = {
  requested: ["wait", "Being checked"],
  scheduled: ["info", "Starts soon"],
  live: ["good", "Live"],
  awaiting_seller: ["wait", "Needs your answer"],
  ended: ["quiet", "Ended"],
  unsold: ["quiet", "Not sold"],
  withdrawn: ["quiet", "Withdrawn"],
  rejected: ["bad", "Not approved"],
  cancelled: ["quiet", "Cancelled"],
};

const booking: Record<ConsultationStatus, [Tone, string]> = {
  pending: ["wait", "Waiting for vet"],
  confirmed: ["good", "Confirmed"],
  completed: ["quiet", "Completed"],
  cancelled: ["quiet", "Cancelled"],
};

// The same booking, seen by the vet
const visit: typeof booking = { ...booking, pending: ["wait", "Needs your answer"] };

const profile: Record<ProfileStatus, [Tone, string]> = {
  pending: ["wait", "Being checked"],
  approved: ["good", "Approved"],
  rejected: ["bad", "Not approved"],
};

const all = { pet, request, order, auction, booking, visit, profile };

export function Status<K extends keyof typeof all>({ of, value }: { of: K; value: keyof (typeof all)[K] }) {
  const [tone, label] = all[of][value] as [Tone, string];
  return <Badge tone={tone}>{label}</Badge>;
}
