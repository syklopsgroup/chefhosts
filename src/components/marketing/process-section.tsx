import type { ComponentType, SVGProps } from "react";

type ProcessStep = {
  body: string;
  icon: "chef" | "invite" | "rating" | "utensils";
  title: string;
};

type ProcessSectionProps = {
  eyebrow: string;
  steps: ProcessStep[];
  title: string;
};

const icons = {
  chef: ChefHatIcon,
  invite: InviteIcon,
  rating: StarIcon,
  utensils: UtensilsIcon,
} satisfies Record<ProcessStep["icon"], ComponentType<SVGProps<SVGSVGElement>>>;

export function ProcessSection({ eyebrow, steps, title }: ProcessSectionProps) {
  return (
    <section className="bg-stone-800 px-4 py-16 text-stone-50 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            {eyebrow}
          </p>
          <h2 className="mt-6 font-serif text-3xl font-semibold tracking-tight text-stone-100 sm:text-4xl">
            {title}
          </h2>
        </div>

        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4 lg:gap-12">
          {steps.map((step, index) => {
            const Icon = icons[step.icon];
            const stepNumber = String(index + 1).padStart(2, "0");

            return (
              <article key={step.title} className="relative">
                <p className="font-serif text-7xl font-semibold leading-none text-stone-700/28 sm:text-8xl">
                  {stepNumber}
                </p>
                <Icon
                  aria-hidden="true"
                  className="mt-7 h-7 w-7 text-amber-400"
                />
                <h3 className="mt-5 font-serif text-2xl font-semibold leading-tight text-stone-100">
                  {step.title}
                </h3>
                <p className="mt-4 max-w-sm text-base leading-7 text-stone-300">
                  {step.body}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function UtensilsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" {...props}>
      <path
        d="M4 3v5.5a3 3 0 0 0 6 0V3M7 3v18M14 3l7 7M14 3v6l-3 3 7 7 3-3-7-7"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function ChefHatIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" {...props}>
      <path
        d="M7 18h10M8 21h8M7.2 18c-.5-2.9-2.7-4.3-2.7-7.2A4.3 4.3 0 0 1 11.9 8a4.3 4.3 0 0 1 7.6 2.8c0 2.9-2.2 4.3-2.7 7.2M8 10.5a3.9 3.9 0 0 1 7.8 0"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function InviteIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" {...props}>
      <path
        d="M4 6h16v12H4zM4 7l8 6 8-6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" {...props}>
      <path
        d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}
