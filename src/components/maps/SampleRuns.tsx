import { COURSE_HEIGHT, COURSE_WIDTH, TILE } from "@/lib/demo-course";
import { createSampleRuns } from "@/lib/sample-runs";
import { DeathMark } from "@/components/maps/MapSurface";

const SCALE = 8;
const TOP = 6;

// The home page picture: forty sample runs at one level, most ending in one pit.
export function SampleRuns() {
  const { level, lives, players, cleared } = createSampleRuns();
  const width = COURSE_WIDTH * SCALE;
  const height = (COURSE_HEIGHT - TOP) * SCALE;
  const tile = TILE * SCALE;
  const inPit = lives.filter((life) => life.death && life.death.x > 70 && life.death.x < 95).length;
  const deaths = lives.filter((life) => life.death).length;

  return (
    <figure className="mt-10 sm:mt-0 lg:-mt-20">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMax slice"
        role="img"
        aria-label={`A platformer level with ${players} sample player trails. ${inPit} of ${deaths} deaths are in the same wide pit.`}
        className="pointer-events-none block h-[320px] w-full sm:h-auto"
      >
        {[...level.ground].map((ground, column) => {
          if (ground === ".") return null;
          const top = (COURSE_HEIGHT - TOP) * SCALE - parseInt(ground, 16) * tile;
          return (
            <g key={column}>
              <rect x={column * tile} y={top} width={tile + 0.5} height={height - top} className="fill-map-line" />
              <rect x={column * tile} y={top} width={tile + 0.5} height="6" fill="#4b6054" />
            </g>
          );
        })}
        {lives.map((life, index) => (
          <polyline
            key={index}
            points={life.points.map((point) => `${(point.x * SCALE).toFixed(1)},${((point.y - TOP) * SCALE).toFixed(1)}`).join(" ")}
            pathLength={1}
            fill="none"
            className="trail stroke-lime"
            strokeOpacity={life.death ? 0.3 : 0.6}
            strokeWidth="2.5"
            strokeLinejoin="round"
            style={{ animationDelay: `${(index % 24) * 50}ms` }}
          />
        ))}
        {lives.map((life, index) =>
          life.death ? (
            <DeathMark
              key={index}
              x={Math.round(life.death.x * SCALE)}
              y={Math.round((life.death.y - TOP) * SCALE)}
              size={9}
              className="death-mark"
              style={{ animationDelay: `${2300 + (index % 24) * 50}ms` }}
            />
          ) : null
        )}
      </svg>
      <figcaption className="bg-map-line">
        <div className="mx-auto flex max-w-[1280px] flex-wrap gap-x-6 gap-y-1 px-5 py-3 text-[15px] text-map-soft sm:px-8">
          <span><strong className="text-white">{players} sample runs at one level.</strong> {cleared} cleared it.</span>
          <span><strong className="text-coral">{inPit} of {deaths} deaths</strong> are in the same pit.</span>
        </div>
      </figcaption>
    </figure>
  );
}
