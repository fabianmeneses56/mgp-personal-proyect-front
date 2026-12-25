import { useState } from "react";

import {
  InbodyDraft,
  InbodyField,
  parseInbodyDraft,
  toInbodyDraft,
} from "@/core/tracking/inbody-draft";
import { InbodyValues } from "@/core/tracking/interfaces/inbody.interface";

/** The InBody values being typed while a record's form is open. */
export const useInbodyForm = (saved: InbodyValues | null) => {
  // Text changes, not values: the backend may return the keys in another order.
  const [initial] = useState(() => toInbodyDraft(saved));
  const [draft, setDraft] = useState<InbodyDraft>(initial);
  const [invalid, setInvalid] = useState<InbodyField[]>([]);

  const isChanged = Object.entries(draft).some(
    ([field, text]) => text !== (initial[field as InbodyField] ?? ""),
  );

  return {
    draft,
    invalid,
    set: (field: InbodyField, text: string) => {
      setDraft((current) => ({ ...current, [field]: text }));
      setInvalid((current) => current.filter((other) => other !== field));
    },
    /** Marks the fields that are wrong and returns them with the values. */
    validate: () => {
      const { values, invalid } = parseInbodyDraft(draft);
      setInvalid(invalid);
      return { invalid, inbodyValues: isChanged ? values : undefined };
    },
  };
};

export type InbodyForm = ReturnType<typeof useInbodyForm>;
