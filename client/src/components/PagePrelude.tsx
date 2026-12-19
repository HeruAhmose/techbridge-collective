import { useId, useState } from "react";

const chapters = {
  help: {
    title: "Follow one help session",
    image: "photography/study-960.webp",
    stages: [
      ["Bring a task", "A benefits form is stuck at an account prompt."],
      [
        "Take the next step",
        "A navigator explains the options. You keep the keyboard.",
      ],
      [
        "Leave with a next move",
        "Finish the task or leave knowing exactly what remains.",
      ],
    ],
    label: "Illustrative session · not a live intake",
    paths: [
      "M50 38H178V126H50ZM68 70H148M68 87H125",
      "M171 83H212L221 68L234 101L245 83H271",
      "M271 46H346V118H271ZM289 81L302 94L329 65",
    ],
  },
  hub: {
    title: "Walk a proposed hub",
    image: "photography/stacks-960.webp",
    stages: [
      ["Open a room", "Start with an accessible neighborhood space."],
      ["Set two seats", "A resident and navigator work next to each other."],
      [
        "Plan the handoff",
        "Agree on hours, privacy and where unfinished work goes.",
      ],
    ],
    label: "Proposed Concord pilot · not an open location",
    paths: [
      "M53 138V28H282V138H53M102 138V106M102 106A32 32 0 0 1 134 138",
      "M150 62H244V98H150ZM173 51H199M173 111H199",
      "M284 76H335V42M323 52L335 40L347 52M284 110H354",
    ],
  },
  impact: {
    title: "Trace an outcome",
    image: "photography/study-960.webp",
    stages: [
      ["Start the record", "One resident brings a specific online task."],
      [
        "Log the work",
        "Record time with the navigator without calling it an outcome.",
      ],
      [
        "Separate the outcome",
        "Track completion, accepted handoff and unresolved work separately.",
      ],
    ],
    label: "Illustrative method · no results or residents displayed",
    paths: [
      "M40 112V50H109V112ZM57 67H90M57 82H90",
      "M110 82H171M171 82A29 29 0 1 0 229 82A29 29 0 1 0 171 82M200 64V84L212 94",
      "M231 82H264M264 37V127M264 37H350M264 82H350M264 127H350",
    ],
  },
  about: {
    title: "Read the crossing",
    image: "studio/bridge.webp",
    stages: [
      [
        "Locate the banks",
        "One shore is the person. The other is the institution.",
      ],
      [
        "Locate the span",
        "The navigator connects them without taking control of the task.",
      ],
      [
        "Locate what makes it last",
        "A neighborhood host and a clear handoff keep the crossing usable.",
      ],
    ],
    label: "Crossing studio artwork · interpretive diagram",
    paths: [
      "M38 106H103L133 133M361 106H296L266 133",
      "M90 106H310M118 106V146M282 106V146M118 142Q200 13 282 142",
      "M118 82V110M200 49V110M282 82V110M88 70H312",
    ],
  },
  dashboard: {
    title: "Inspect a sample record",
    image: null,
    stages: [
      ["Open the record", "This walkthrough uses a fictional task."],
      [
        "Read the status",
        "A status distinguishes help given from a task completed.",
      ],
      [
        "Check what is missing",
        "An unresolved task still needs a next step; it is not counted as finished.",
      ],
    ],
    label: "Simulation · no live records",
    paths: [
      "M62 35H338V132H62ZM78 52H322M78 75H151M78 99H138",
      "M181 67H315V87H181ZM181 102H284",
      "M301 98V124M288 111H314M78 116H159",
    ],
  },
} as const;

export default function PagePrelude({
  chapter,
}: {
  chapter: keyof typeof chapters;
}) {
  const data = chapters[chapter];
  const id = useId();
  const [step, setStep] = useState(-1);
  const [decoded, setDecoded] = useState(false);
  const active = step >= 0;
  return (
    <section
      aria-label={data.title}
      className="my-6 max-w-2xl overflow-hidden rounded-xl border border-[#f7d88a]/35 bg-[#071c15] text-[#fcf5e5]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2">
        <span className="font-display text-lg">{data.title}</span>
        <button
          type="button"
          aria-expanded={active}
          aria-controls={id}
          onClick={() => setStep(active ? -1 : 0)}
          className="min-h-11 rounded border border-[#f7d88a]/55 px-3 text-sm font-semibold text-[#f7d88a] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {active ? "Close opening" : "Play chapter"}
        </button>
      </div>
      <div id={id} hidden={!active}>
        {active && (
          <>
            <div className="relative isolate aspect-[3/1] overflow-hidden border-y border-[#f7d88a]/20 bg-[#102d22]">
              {data.image && (
                <img
                  src={import.meta.env.BASE_URL + data.image}
                  alt=""
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-300"
                  style={{ opacity: decoded ? 0.27 : 0 }}
                  onLoad={event => {
                    const image = event.currentTarget;
                    void image.decode().then(
                      () => setDecoded(true),
                      () => {}
                    );
                  }}
                />
              )}
              <svg
                viewBox="0 0 400 166"
                aria-hidden="true"
                className="relative h-full w-full"
              >
                <path
                  d="M0 28H400M0 83H400M0 139H400"
                  stroke="#f7d88a"
                  strokeOpacity=".25"
                  strokeDasharray="3 7"
                />
                {data.paths.map((path, i) => (
                  <path
                    key={path}
                    data-chapter-layer={i}
                    d={path}
                    fill="none"
                    stroke={i === step ? "#ffdb88" : "#9adac0"}
                    strokeWidth={i === step ? 3 : 2}
                    opacity={i > step ? 0 : 1}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="motion-safe:transition-opacity motion-safe:duration-300"
                  />
                ))}
              </svg>
            </div>
            <div className="px-4 py-3">
              <div aria-live="polite" aria-atomic="true">
                <p className="text-xs text-[#f7d88a]">
                  {data.label} · {step + 1}/3
                </p>
                <p className="mt-1 font-semibold">{data.stages[step][0]}</p>
                <p className="text-sm">{data.stages[step][1]}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep((step + 1) % 3)}
                className="min-h-11 rounded px-1 text-sm font-semibold text-[#f7d88a] underline underline-offset-4 focus-visible:outline-2"
              >
                {step === 2 ? "Restart chapter" : "Next beat"}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
