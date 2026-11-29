import { z } from "zod";

import { normalizeYouTubeUrl } from "@/lib/youtube";

import { optionalText, uuidSchema } from "./common";

/**
 * Recording what a match finished.
 *
 * `state` leads because it decides whether the rest means anything: PENDING is
 * a match with no score yet, which is not the same as a 0–0 and is the state
 * every match is in until somebody types one. The refinement below is the same
 * rule the database enforces, stated here so the form can show it on the field
 * rather than as a failed save.
 */

const scoreSchema = z.coerce.number().int().min(0).max(300);

/**
 * Per-quarter scores, not cumulative.
 *
 * Optional: a coach reporting Sunday's result from the car park knows 67–59 and
 * not the quarters. Imported sheets always carry them, because they are what a
 * referto's circled rungs are checked against.
 */
const periodsSchema = z
  .array(z.coerce.number().int().min(0).max(200))
  .max(8)
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

/**
 * A YouTube link per quarter, in quarter order; empty boxes are null.
 *
 * Optional, and absent means "leave them as they are": the sheet import and
 * any other caller that knows nothing of videos must not erase them. Each
 * link is checked and stored in its canonical form here, so a link that is
 * not YouTube is refused on its own field rather than saved.
 */
const periodVideosSchema = z
  .array(
    z
      .string()
      .nullable()
      .transform((value, ctx) => {
        if (value === null || value.trim() === "") return null;
        const url = normalizeYouTubeUrl(value);
        if (!url) {
          ctx.addIssue({ code: "custom", message: "Paste a YouTube link." });
          return z.NEVER;
        }
        return url;
      }),
  )
  .max(8)
  .optional()
  // All empty is the same as none: nothing is stored.
  .transform((value) =>
    value === undefined ? undefined : value.some((url) => url !== null) ? value : null,
  );

export const saveResultSchema = z
  .object({
    eventId: uuidSchema,
    teamId: uuidSchema,
    state: z.enum(["PENDING", "PLAYED", "FORFEIT", "ABANDONED"]).default("PLAYED"),
    ourScore: scoreSchema.optional(),
    theirScore: scoreSchema.optional(),
    ourPeriods: periodsSchema,
    theirPeriods: periodsSchema,
    periodVideos: periodVideosSchema,
    /*
      Absent keeps the note already there; null or empty clears it. The form
      always sends it, so a coach can still delete a note — but a sheet import
      has no note of its own and used to write null over the coach's.
    */
    notes: z.union([z.undefined(), optionalText(1000)]),
  })
  .refine(
    (value) =>
      value.state === "PENDING" ||
      (value.ourScore !== undefined && value.theirScore !== undefined),
    { message: "Enter both scores.", path: ["ourScore"] },
  )
  .refine(
    (value) =>
      value.ourPeriods === null ||
      value.theirPeriods === null ||
      value.ourPeriods.length === value.theirPeriods.length,
    { message: "Both sides need the same number of quarters.", path: ["ourPeriods"] },
  )
  .refine(
    // The quarters must add up to the score they are quarters of; a sheet whose
    // periods disagree with its total is a misreading, not a result.
    (value) =>
      value.state === "PENDING" ||
      value.ourPeriods === null ||
      value.ourPeriods.reduce((sum, period) => sum + period, 0) === value.ourScore,
    { message: "The quarters do not add up to our score.", path: ["ourPeriods"] },
  )
  .refine(
    (value) =>
      value.state === "PENDING" ||
      value.theirPeriods === null ||
      value.theirPeriods.reduce((sum, period) => sum + period, 0) === value.theirScore,
    { message: "The quarters do not add up to their score.", path: ["theirPeriods"] },
  );

export type SaveResultInput = z.infer<typeof saveResultSchema>;
