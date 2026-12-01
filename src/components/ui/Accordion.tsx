"use client";

import { useId, useState } from "react";
import { MaterialIcon } from "./MaterialIcon";

export type AccordionItem = {
  id?: string;
  question: string;
  answer: string;
};

type AccordionProps = {
  items: AccordionItem[];
};

export function Accordion({ items }: AccordionProps) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-outline-variant/40 rounded border border-outline-variant/40 bg-surface-container-lowest">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `${baseId}-panel-${index}`;
        const buttonId = `${baseId}-button-${index}`;

        return (
          <div key={item.id ?? index}>
            <h3>
              <button
                id={buttonId}
                type="button"
                className="flex w-full items-start justify-between gap-4 px-4 py-3.5 text-left type-headline-sm text-primary transition-colors hover:bg-surface-container-low sm:items-center sm:px-5"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <span>{item.question}</span>
                <MaterialIcon
                  name={isOpen ? "expand_less" : "expand_more"}
                  className="mt-0.5 shrink-0 text-secondary sm:mt-0"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="px-4 pb-4 type-body-sm leading-relaxed text-on-surface-variant sm:px-5"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}