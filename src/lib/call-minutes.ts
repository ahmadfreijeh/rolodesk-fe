import { z } from "zod";

/** A call length typed into a number field: whole minutes, 1 to 480 (PRD 04). */
export function callMinutesField(emptyMessage: string) {
  return z
    .string()
    .min(1, emptyMessage)
    .refine((value) => {
      const minutes = Number(value);
      return Number.isInteger(minutes) && minutes >= 1 && minutes <= 480;
    }, "Enter whole minutes, from 1 to 480");
}
