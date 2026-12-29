export default function Loading() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Loading</span>
      <div className="h-9 w-72 max-w-full bg-line" />
      <div className="mt-4 h-5 w-96 max-w-full bg-line" />
      <div className="mt-10 h-80 bg-line/70" />
    </div>
  );
}
