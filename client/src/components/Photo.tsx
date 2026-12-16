const subjects = {
  viaduct: "Linn Cove Viaduct, North Carolina",
  access: "Hands at a laptop keyboard",
  study: "A reading room in natural light",
  stacks: "A library reading room",
  daybreak: "Sunrise colors above a forested ridge",
} as const;
type Plate = keyof typeof subjects;
type Props = { name: Plate; mode?: "still" | "backdrop"; lazy?: boolean };

export function Photo({ name, mode = "still", lazy = false }: Props) {
  const root = import.meta.env.BASE_URL + "photography/";
  const file = (width: number) => root + name + "-" + width + ".webp";
  return (
    <figure className={"editorial-photo photo-" + mode}>
      <img
        data-photo={name}
        width={3840}
        height={2160}
        alt=""
        src={file(1920)}
        srcSet={[960, 1920, 3840].map(w => file(w) + " " + w + "w").join(", ")}
        sizes={
          mode === "backdrop" ? "100vw" : "(min-width: 1024px) 60vw, 100vw"
        }
        loading={lazy ? "lazy" : "eager"}
        fetchPriority={lazy ? "auto" : "high"}
        decoding="async"
      />
      <figcaption>
        {subjects[name]} ·{" "}
        <a
          href={root + "credits.html#" + name}
          target="_blank"
          rel="noopener noreferrer"
        >
          Photo credit
        </a>
      </figcaption>
    </figure>
  );
}
