import {
  startTransition,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";

/**
 * Mounts a heavy component only when the placeholder nears the viewport. The
 * placeholder (prerendered, meaningful content) is shown until then.
 *
 * The component's chunk is fetched while the browser is idle after load, and
 * it mounts as a transition, so React renders it in small slices instead of
 * one long task mid-scroll. (No Suspense: the page-level <ViewTransition> is
 * update="none", so this never snapshots the page.)
 */
export function LazyMount<P extends object>({
  placeholder,
  load,
  props,
  margin = "600px",
}: {
  placeholder: ReactNode;
  load: () => Promise<ComponentType<P>>;
  props: P;
  margin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [Comp, setComp] = useState<ComponentType<P> | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let alive = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e!.isIntersecting) return;
        io.disconnect();
        load()
          .then((C) => alive && startTransition(() => setComp(() => C)))
          .catch(() => {});
      },
      { rootMargin: margin },
    );
    io.observe(el);
    let idle = 0;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
    const timer = window.setTimeout(() => {
      idle = ric(() => void load().catch(() => {}), { timeout: 4000 });
    }, 2500);
    return () => {
      alive = false;
      io.disconnect();
      clearTimeout(timer);
      if (idle) window.cancelIdleCallback?.(idle);
    };
  }, [margin, load]);
  return <div ref={ref}>{Comp ? <Comp {...props} /> : placeholder}</div>;
}
