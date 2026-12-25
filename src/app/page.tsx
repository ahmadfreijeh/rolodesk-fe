import { Button } from "@/components/ui/button";

// A check page for the design system (FE T002). Replaced later.

const badgeShape =
  "inline-flex items-center gap-1 h-5 px-1.5 rounded-sm border text-xs font-medium";

const badges = [
  {
    label: "Sourced",
    classes: "bg-neutral-subtle text-neutral border-neutral-border",
  },
  {
    label: "Completed",
    classes: "bg-success-subtle text-success border-success-border",
  },
  {
    label: "Expiring soon",
    classes: "bg-warning-subtle text-warning border-warning-border",
  },
  {
    label: "Rejected",
    classes: "bg-danger-subtle text-danger border-danger-border",
  },
];

export default function Home() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">Design system check</h1>

      <section className="flex flex-col gap-2">
        <h2 className="text-base font-semibold">Button</h2>
        <div>
          <Button>Save</Button>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-base font-semibold">Status badges</h2>
        <div className="flex flex-wrap gap-2">
          {badges.map((badge) => (
            <span
              key={badge.label}
              className={`${badgeShape} ${badge.classes}`}
            >
              {badge.label}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}
