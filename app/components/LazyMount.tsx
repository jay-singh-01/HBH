import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Mounts heavy children only when the placeholder nears the viewport. The
 * placeholder (prerendered, meaningful content) is shown until then.
 */
export function LazyMount({
  children,
  placeholder,
  margin = "600px",
}: {
  children: ReactNode;
  placeholder: ReactNode;
  margin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e!.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return <div ref={ref}>{show ? children : placeholder}</div>;
}
