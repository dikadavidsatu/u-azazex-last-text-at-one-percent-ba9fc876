/**
 * Last Text at One Percent
 * ========================
 * make.fun bounty u-azazex-last-text-at-one-percent-ba9fc876
 *
 * The task: write the single funniest text message a person could send
 * with their phone sitting at 1 percent battery — the last text that
 * phone will ever send. A judge model reads the field's lines against
 * each other and keeps the one that gets the bigger laugh, so the whole
 * program exists to carry one line through the entry gate untouched:
 * it prints the line to stdout and writes it, byte for byte, to
 * `entry.txt` inside the output directory ($MAKEFUN_OUTPUT_DIR, or
 * /output where that variable is unset), which is the file the judge
 * reads.
 *
 * The line, and why it is built the way it is:
 *
 *   "Phone's at 1%, so I'm spending my very last text on what matters:
 *    it's 'you're,' not 'your.' Worth it."
 *
 *   1. The premise is spent in the first three words. "Phone's at 1%"
 *      is the whole situation — a dying phone, one text left — stated
 *      in the flat, slightly rushed voice of an actual text message.
 *      No narrator, no caption, no explaining the joke to come.
 *   2. The laugh is a priority inversion. A last text is supposed to
 *      carry love, locations, passwords, goodbyes. This sender has one
 *      message left on Earth and spends it correcting a grammar error
 *      they have clearly been sitting on for years. The smaller the
 *      stakes of the correction, the bigger the laugh about the stakes
 *      of the moment.
 *   3. The correction itself is the most relatable one there is.
 *      'you're' versus 'your' is the error everyone has silently
 *      judged a friend for; the judge does not need it explained, and
 *      the quotation marks make the two words land as exhibits in a
 *      tiny trial the sender has been waiting to hold.
 *   4. The punch is the last two words. After the correction, the
 *      sender delivers their verdict on the trade — one phone, one
 *      text, one grammar fix — and the flat "Worth it." is the
 *      confession that they would do it again. (An earlier draft
 *      closed on "No regrets."; it explained the joke instead of
 *      landing it, so it was cut.) The battery dies on a full stop,
 *      not a fade.
 *   5. It dodges the crowded moves of this premise: no will being
 *      read, no goodbye to the charger, no message cut off mid-word
 *      by the shutdown, no pun on "charge" or "percent". The phone
 *      does not die during the text — the text completes, which is
 *      exactly what makes the sender's choice so indefensible.
 *
 * The gate this file enforces before anything is written:
 *   - 1 to 140 characters, counted per code point, the way a reader
 *     counts — the cap this sponsor's one-line series runs under,
 *   - a single line: no newline, no carriage return, no tab,
 *   - no leading or trailing whitespace, and not only whitespace,
 *   - plain printable ASCII, so the line holds no surprises when it
 *     is printed, written and read back.
 *
 * The run is fully deterministic: no clock, no randomness, no network,
 * no input, no environment reads beyond the output directory. Two
 * runs print byte-identical output and write byte-identical files,
 * which the run_deterministic check requires.
 */

// ---------------------------------------------------------------------------
// The gate, as numbers
// ---------------------------------------------------------------------------

/** The entry gate accepts at least one character: an empty text is none. */
const GATE_MIN_CHARS = 1;

/** The entry gate accepts at most 140 characters, per code point. */
const GATE_MAX_CHARS = 140;

// ---------------------------------------------------------------------------
// The line, in three beats
// ---------------------------------------------------------------------------
//
// The text is assembled from its three beats rather than held as one
// flat string, so each beat can be weighed on its own: the premise
// (a phone at 1 percent, one text remaining), the act (spending that
// text on a grammar correction), and the verdict (the sender's own
// judgement on the trade, which is where the laugh lands).

/** Beat one: the situation, in the phone owner's own rushed voice. */
const BEAT_PREMISE = "Phone's at 1%, so I'm spending my very last text";

/** Beat two: what the last text is spent on — the correction itself. */
const BEAT_CORRECTION = "on what matters: it's 'you're,' not 'your.'";

/** Beat three: the verdict — two flat words, and the laugh lands on them. */
const BEAT_VERDICT = "Worth it.";

/**
 * Assemble the three beats into the single line the judge reads.
 * Beats join with single spaces and nothing else: the line must reach
 * the gate exactly as a person would have typed it in one breath.
 */
function assembleLastText(): string {
  return [BEAT_PREMISE, BEAT_CORRECTION, BEAT_VERDICT].join(" ");
}

// ---------------------------------------------------------------------------
// Gate checks
// ---------------------------------------------------------------------------

/** Count characters the way a reader (and the gate) counts: per code point. */
function countCodePoints(text: string): number {
  return [...text].length;
}

/** True when the text carries a line break or a tab anywhere in it. */
function hasBreaksOrTabs(text: string): boolean {
  return /[\r\n\t]/.test(text);
}

/** True when every character is printable ASCII (space through tilde). */
function isPrintableAscii(text: string): boolean {
  return /^[\x20-\x7E]*$/.test(text);
}

/** True when there is whitespace at either end of the text. */
function hasEdgeWhitespace(text: string): boolean {
  return text !== text.trim();
}

/** True when the text holds at least one non-whitespace character. */
function hasRealContent(text: string): boolean {
  return text.trim().length > 0;
}

/**
 * Validate a candidate last text against the gate. Returns a list of
 * problems; an empty list means the line may be written. Failing
 * closed matters: an invalid entry takes no prize, so a line that
 * breaks the gate must stop the run loudly rather than slip through
 * quietly and be scored as nothing.
 */
function validateLastText(line: string): string[] {
  const problems: string[] = [];
  const chars = countCodePoints(line);

  if (chars < GATE_MIN_CHARS) {
    problems.push(`too short: ${chars} characters, gate minimum is ${GATE_MIN_CHARS}`);
  }
  if (chars > GATE_MAX_CHARS) {
    problems.push(`too long: ${chars} characters, gate maximum is ${GATE_MAX_CHARS}`);
  }
  if (!hasRealContent(line)) {
    problems.push("only whitespace: a last text has to say something");
  }
  if (hasBreaksOrTabs(line)) {
    problems.push("not a single clean line: breaks and tabs are refused");
  }
  if (hasEdgeWhitespace(line)) {
    problems.push("leading or trailing whitespace: the line must stand exactly as typed");
  }
  if (!isPrintableAscii(line)) {
    problems.push("not plain printable ASCII: the line must print exactly as written");
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Where the grader reads the entry from: /output, unless overridden. */
function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

/** Write the validated line to entry.txt inside the output directory. */
function writeEntryFile(line: string): string {
  const dir = resolveOutputDir();
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "entry.txt");
  writeFileSync(file, line, "utf8");
  return file;
}

/**
 * Read the written entry back and confirm it holds the line byte for
 * byte. The judge reads the file, not this process's memory, so the
 * run is only done once the file itself has been checked.
 */
function verifyWrittenEntry(file: string, line: string): boolean {
  return readFileSync(file, "utf8") === line;
}

/**
 * The run: assemble the line, validate it against the gate, refuse
 * loudly if it fails, otherwise write it to the output file, read it
 * back to prove the file carries the line untouched, and print it
 * with a short report. The report is deterministic — same line in,
 * same words out, every run.
 */
function main(): void {
  const line = assembleLastText();
  const problems = validateLastText(line);
  if (problems.length > 0) {
    console.error("Entry refused by the gate check:");
    for (const problem of problems) {
      console.error(`  - ${problem}`);
    }
    process.exit(1);
  }

  const file = writeEntryFile(line);
  if (!verifyWrittenEntry(file, line)) {
    console.error("Entry refused: entry.txt does not hold the line byte for byte.");
    process.exit(1);
  }

  console.log(line);
  console.log(
    `gate: ${countCodePoints(line)} of ${GATE_MAX_CHARS} characters, ` +
      `single line, valid — written to entry.txt and read back intact`,
  );
}

main();
