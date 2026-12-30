import type { ProjectRecord } from "../content/types";
import { cn } from "../utils/cn";

function RelayDiagram() {
  return (
    <svg viewBox="0 0 640 400" className="h-full w-full" role="img" aria-label="Relay event fan-out diagram">
      <rect width="640" height="400" fill="#eef1f6" />
      <text x="28" y="38" fontSize="13" fontFamily="IBM Plex Mono, monospace" fill="#596059">event ingress → delivery ledger</text>
      <g stroke="#1d46b8" strokeWidth="1.5" fill="none">
        <path d="M176 200 H256 M386 200 H454 M454 200 V108 H498 M454 200 H498 M454 200 V292 H498" />
        <path d="m244 194 12 6-12 6 M486 102l12 6-12 6 M486 194l12 6-12 6 M486 286l12 6-12 6" />
      </g>
      <g fill="#fbfcfa" stroke="#9da59b">
        <rect x="28" y="158" width="148" height="84" rx="2" />
        <rect x="256" y="138" width="130" height="124" rx="2" />
        <rect x="498" y="76" width="114" height="64" rx="2" />
        <rect x="498" y="168" width="114" height="64" rx="2" />
        <rect x="498" y="260" width="114" height="64" rx="2" />
      </g>
      <g fill="#151713" fontFamily="IBM Plex Mono, monospace">
        <text x="46" y="188" fontSize="14">invoice.paid</text>
        <text x="46" y="212" fontSize="11" fill="#596059">evt_8f21c9</text>
        <text x="274" y="184" fontSize="14">queue</text>
        <text x="274" y="208" fontSize="11" fill="#596059">8 retries</text>
        <text x="274" y="230" fontSize="11" fill="#596059">full jitter</text>
        {["api.acme.dev", "hooks.linear.app", "worker.internal"].map((host, index) => (
          <text key={host} x="512" y={104 + index * 92} fontSize="11">{host}</text>
        ))}
      </g>
      <g fill="#1d46b8" fontFamily="IBM Plex Mono, monospace" fontSize="10">
        <text x="512" y="124">200; 38ms</text>
        <text x="512" y="216">200; 41ms</text>
        <text x="512" y="308">retry; 4.2s</text>
      </g>
    </svg>
  );
}

function InkwellDiagram() {
  return (
    <svg viewBox="0 0 640 400" className="h-full w-full" role="img" aria-label="Inkwell collaborative document diagram">
      <rect width="640" height="400" fill="#eef1f6" />
      <rect x="72" y="42" width="496" height="316" fill="#fbfcfa" stroke="#9da59b" />
      <path d="M72 86h496" stroke="#c9cec6" />
      <text x="96" y="70" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#596059">launch-notes / shared document</text>
      <text x="102" y="128" fontSize="22" fontWeight="500" fill="#151713">Launch is a feature.</text>
      <g stroke="#c9cec6" strokeWidth="8" strokeLinecap="square">
        <path d="M102 164h382 M102 192h410 M102 220h330 M102 260h396 M102 288h272" />
      </g>
      <path d="M342 154v48" stroke="#1d46b8" strokeWidth="2" />
      <rect x="344" y="140" width="58" height="20" fill="#1d46b8" />
      <text x="352" y="154" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="white">Maya</text>
      <path d="M420 250v48" stroke="#151713" strokeWidth="2" />
      <rect x="370" y="304" width="104" height="20" fill="#151713" />
      <text x="378" y="318" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="white">Tanmay</text>
      <text x="96" y="340" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#596059">Yjs CRDT; Redis fan-out; server-enforced roles</text>
    </svg>
  );
}

function TypographicCover({ project }: { project: ProjectRecord }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#e8ebe6] p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4 text-[0.7rem] text-muted">
        <span>{project.category}</span>
        <span>{project.year}</span>
      </div>
      <p className="max-w-[12ch] text-[clamp(1.8rem,4vw,3.4rem)] leading-[0.98] font-medium tracking-[-0.055em]">
        {project.title}
      </p>
      <div className="h-1 w-14" style={{ backgroundColor: project.accent || "#1d46b8" }} />
    </div>
  );
}

export function ProjectMedia({
  project,
  className,
}: {
  project: ProjectRecord;
  className?: string;
}) {
  const image = project.screenshots[0];

  return (
    <div
      className={cn(
        "overflow-hidden border border-line bg-surface",
        !image && "aspect-[16/10]",
        className,
      )}
    >
      {image ? (
        <img
          src={image}
          alt={`${project.title} screenshot`}
          loading="lazy"
          className="block h-auto max-h-[520px] w-full object-contain"
        />
      ) : project.visual === "relay" ? (
        <RelayDiagram />
      ) : project.visual === "inkwell" ? (
        <InkwellDiagram />
      ) : (
        <TypographicCover project={project} />
      )}
    </div>
  );
}