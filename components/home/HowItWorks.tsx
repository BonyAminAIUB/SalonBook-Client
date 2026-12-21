import { CalendarDays, CircleCheck, CreditCard, type LucideIcon } from "lucide-react";

type Step = {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

const steps: Step[] = [
  {
    number: "01",
    title: "Browse & Request",
    description:
      "Explore active services, choose your preferred date & preferred time slot, and send a booking request.",
    icon: CalendarDays,
  },
  {
    number: "02",
    title: "Salon Confirmation",
    description:
      "Our admin reviews your schedule and quickly confirms your appointment right in your dashboard.",
    icon: CircleCheck,
  },
  {
    number: "03",
    title: "Secure Payment & Visit",
    description:
      "Complete payment securely online via Stripe once confirmed, and enjoy your session.",
    icon: CreditCard,
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-[#fbf9f6] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
          How SalonBook Works
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-6 text-[#7b7169]">
          Three clear steps from choosing your treatment to stepping into the chair.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-xl border border-[#ece5dc] bg-white p-6"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f8eaee] text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#f4ece3] px-2.5 py-1 text-xs font-medium text-[#9a7556]">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#7b7169]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
