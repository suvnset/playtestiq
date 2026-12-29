"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { extentOf } from "@/lib/extent";
import { formatDuration, formatEventName, formatLevel } from "@/lib/format";
import { createProjection, DeathMark, MapSurface } from "@/components/maps/MapSurface";

export type ReplayEvent = {
  id: string;
  name: string;
  // seconds since the session began
  at: number;
  level: string | null;
  x: number | null;
  y: number | null;
};

type PlacedEvent = ReplayEvent & { x: number; y: number };

const SPEEDS = [1, 4, 12];
const DIED = "player_died";

export function SessionReplay({ events, startAt = 0 }: { events: ReplayEvent[]; startAt?: number }) {
  const duration = Math.max(events.at(-1)?.at ?? 0, 0.1);
  const [time, setTime] = useState(startAt);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(4);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const elapsed = ((now - last) / 1000) * speed;
      last = now;
      setTime((current) => Math.min(duration, current + elapsed));
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, duration]);

  const finished = time >= duration;
  const isPlaying = playing && !finished;
  const currentIndex = Math.max(0, events.findLastIndex((event) => event.at <= time));

  // keep the current event in view without moving the page itself
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[currentIndex] as HTMLElement | undefined;
    if (list && item) list.scrollTop = item.offsetTop - list.clientHeight / 2;
  }, [currentIndex]);

  function togglePlay() {
    if (finished) setTime(0);
    setPlaying(!isPlaying);
  }

  function seek(next: number) {
    setPlaying(false);
    setTime(next);
  }

  // the map shows the level the player is in right now
  const placed = events.filter((event): event is PlacedEvent => event.x !== null && event.y !== null);
  const current = placed.findLast((event) => event.at <= time) ?? placed[0];
  const inLevel = placed.filter((event) => event.level === current?.level);
  const extent = extentOf(inLevel);
  const project = createProjection(extent);
  const past = inLevel.filter((event) => event.at <= time);

  // move the player between marks, but never slide from a death to the respawn
  const next = inLevel.find((event) => event.at > time);
  let player = current;
  if (current && next && current.name !== DIED && next.at > current.at) {
    const progress = Math.max(0, (time - current.at) / (next.at - current.at));
    player = {
      ...current,
      x: current.x + (next.x - current.x) * progress,
      y: current.y + (next.y - current.y) * progress,
    };
  }

  // each life is its own line
  const lives: { x: number; y: number }[][] = [[]];
  for (const event of past) {
    lives[lives.length - 1].push(event);
    if (event.name === DIED) lives.push([]);
  }
  if (player && past.length > 0 && current.name !== DIED) lives[lives.length - 1].push(player);

  return (
    <div className="on-dark tile-corners bg-map text-white">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col justify-center">
          {player ? (
            <MapSurface extent={extent} label={`Path through ${current.level ? formatLevel(current.level) : "the level"} at ${formatDuration(time)}`}>
              {lives.map((life, index) => (
                <polyline
                  key={index}
                  points={life.map((point) => `${project.x(point.x)},${project.y(point.y)}`).join(" ")}
                  fill="none"
                  className="stroke-lime"
                  strokeOpacity={index === lives.length - 1 ? 1 : 0.35}
                  strokeWidth="5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
              {past.map((event) =>
                event.name === DIED ? (
                  <DeathMark key={event.id} x={project.x(event.x)} y={project.y(event.y)} size={12} />
                ) : (
                  <circle key={event.id} cx={project.x(event.x)} cy={project.y(event.y)} r="6" className="fill-map stroke-lime" strokeWidth="3" />
                )
              )}
              <rect x={project.x(player.x) - 13} y={project.y(player.y) - 13} width="26" height="26" className="fill-white stroke-map" strokeWidth="5" />
            </MapSurface>
          ) : (
            <p className="px-6 py-20 text-center text-map-soft">
              No event in this session has x and y, so there is no path to draw. The timeline still works.
            </p>
          )}
        </div>

        <div className="flex flex-col border-t border-map-line lg:border-t-0 lg:border-l">
          <p className="border-b border-map-line px-4 py-3 text-sm text-map-soft">
            <strong className="text-white">{current?.level ? formatLevel(current.level) : "Session"}</strong>
            {" at "}
            {formatDuration(time)}
          </p>
          <ol ref={listRef} className="relative h-56 overflow-y-auto lg:h-auto lg:min-h-64 lg:flex-1 lg:basis-0">
            {events.map((event, index) => (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => seek(event.at)}
                  aria-current={index === currentIndex ? "step" : undefined}
                  className={`flex w-full items-center gap-3 px-4 py-2 text-left text-[15px] -outline-offset-2 ${
                    index === currentIndex ? "bg-map-line text-white" : event.at <= time ? "text-white hover:bg-map-line/60" : "text-map-soft hover:bg-map-line/60"
                  }`}
                >
                  <span className="w-11 shrink-0 text-sm text-map-soft tabular-nums">{formatDuration(event.at)}</span>
                  <span className={`size-2 shrink-0 ${event.name === DIED ? "bg-coral" : "bg-lime"} ${event.at <= time ? "" : "opacity-40"}`} />
                  <span className="truncate">{formatEventName(event.name)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-map-line px-4 py-3">
        <button type="button" onClick={togglePlay} className="inline-flex h-10 w-28 items-center justify-center gap-2 bg-lime font-bold text-ink transition-colors hover:bg-[#e3f77a] focus-visible:outline-white">
          {isPlaying ? <Pause className="size-4" /> : finished ? <RotateCcw className="size-4" /> : <Play className="size-4" />}
          {isPlaying ? "Pause" : finished ? "Replay" : "Play"}
        </button>

        <div className="relative order-last w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={time}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Position in the session"
            aria-valuetext={formatDuration(time)}
            className="block h-6 w-full cursor-pointer accent-lime"
          />
          <div aria-hidden="true" className="relative mx-2 h-2">
            {events.filter((event) => event.name === DIED).map((event) => (
              <span key={event.id} className="absolute h-2 w-[3px] -translate-x-1/2 bg-coral" style={{ left: `${(event.at / duration) * 100}%` }} />
            ))}
          </div>
        </div>

        <span className="text-sm text-map-soft tabular-nums">{formatDuration(time)} of {formatDuration(duration)}</span>
        <div role="group" aria-label="Playback speed" className="ml-auto flex border border-map-soft/50 sm:ml-0">
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={speed === value}
              onClick={() => setSpeed(value)}
              className={`h-9 px-3 text-sm font-semibold ${speed === value ? "bg-white text-ink" : "text-map-soft hover:text-white"}`}
            >
              {value}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
