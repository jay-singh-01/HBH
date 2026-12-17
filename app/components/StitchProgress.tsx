import { useNavigation } from "react-router";

/**
 * The stitch line along the top: scroll progress (CSS scroll-driven, off the
 * main thread) and, while a route loads, a stitch that sews itself across.
 */
export function StitchProgress() {
  const nav = useNavigation();
  const loading = nav.state === "loading";
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="progress-stitch h-full w-full"
        style={{
          background: "var(--color-brass)",
        }}
      />
      {loading && <div className="nav-sewing absolute inset-0" />}
    </div>
  );
}
