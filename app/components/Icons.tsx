/**
 * Thin-stroke custom icons. 24×24, 1.75 stroke, currentColor.
 * The WhatsApp glyph is the official mark, used unaltered as the brand allows.
 */
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 24, children, ...rest }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const ZipPullIcon = (p: P) => (
  <Base {...p}>
    <path d="M12 2v5" />
    <rect x="9" y="7" width="6" height="4" rx="1.2" />
    <path d="M10 11l-1 9a3 3 0 0 0 6 0l-1-9" />
    <circle cx="12" cy="17.5" r="1" />
  </Base>
);

export const TagIcon = (p: P) => (
  <Base {...p}>
    <path d="M4 9.5 9.5 4H20v16H4z" />
    <circle cx="9.5" cy="9.5" r="1.6" />
    <path d="M9.5 8C8 5 6 3 3 3" />
    <path d="M9 15h7M9 18h4" />
  </Base>
);

export const TrolleyIcon = (p: P) => (
  <Base {...p}>
    <path d="M9 6V2.5h6V6" />
    <rect x="6" y="6" width="12" height="13" rx="2.5" />
    <path d="M10 9v7M14 9v7" />
    <circle cx="8.5" cy="21" r="1" />
    <circle cx="15.5" cy="21" r="1" />
  </Base>
);

export const BackpackIcon = (p: P) => (
  <Base {...p}>
    <path d="M9 4.5a3 3 0 0 1 6 0" />
    <path d="M5 11a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" />
    <path d="M8.5 14h7v4h-7z" />
  </Base>
);

export const PhoneIcon = (p: P) => (
  <Base {...p}>
    <path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 5.2 5.2l1.4-2.1 4.2 1.6V17a2.5 2.5 0 0 1-2.5 2.5A15.5 15.5 0 0 1 2.5 6 2.5 2.5 0 0 1 5 3.5z" />
  </Base>
);

export const PinIcon = (p: P) => (
  <Base {...p}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Base>
);

export const DirectionsIcon = (p: P) => (
  <Base {...p}>
    <path d="M12 2.5 21.5 12 12 21.5 2.5 12z" />
    <path d="M9 13.5V11a1.5 1.5 0 0 1 1.5-1.5H15" />
    <path d="m13 7.5 2 2-2 2" />
  </Base>
);

export const ListIcon = (p: P) => (
  <Base {...p}>
    <path d="M6 3.5h12v17H6z" />
    <path d="M9 8h6M9 12h6M9 16h3" />
    <path d="M10 2v3M14 2v3" />
  </Base>
);

export const MenuIcon = (p: P) => (
  <Base {...p}>
    <path d="M4 8h16M4 16h10" />
  </Base>
);

export const CloseIcon = (p: P) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
);

export const PlusIcon = (p: P) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);

export const MinusIcon = (p: P) => (
  <Base {...p}>
    <path d="M5 12h14" />
  </Base>
);

export const ArrowIcon = (p: P) => (
  <Base {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
);

export const ClockIcon = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Base>
);

export const TruckIcon = (p: P) => (
  <Base {...p}>
    <path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7" />
    <circle cx="6.5" cy="17.5" r="1.8" />
    <circle cx="16.5" cy="17.5" r="1.8" />
  </Base>
);

export const CopyIcon = (p: P) => (
  <Base {...p}>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" />
  </Base>
);

export const ShareIcon = (p: P) => (
  <Base {...p}>
    <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" />
    <path d="M5 12v7.5h14V12" />
  </Base>
);

export const StarIcon = (p: P) => (
  <Base {...p}>
    <path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 2.8 1.1-6.1-4.5-4.3 6.1-.8z" />
  </Base>
);

export const TiltIcon = (p: P) => (
  <Base {...p}>
    <rect x="7" y="3" width="10" height="18" rx="2.5" transform="rotate(-12 12 12)" />
    <path d="M3 8a10 10 0 0 0 0 8M21 8a10 10 0 0 1 0 8" />
  </Base>
);

export const InstagramIcon = (p: P) => (
  <Base {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r=".6" fill="currentColor" />
  </Base>
);
export const FacebookIcon = (p: P) => (
  <Base {...p}>
    <path d="M14.5 21v-7.5H17l.5-3h-3V8.8c0-.9.4-1.6 1.7-1.6h1.4V4.5a17 17 0 0 0-2.3-.2c-2.4 0-3.8 1.4-3.8 4V10.5H9v3h2.5V21" />
  </Base>
);
export const YoutubeIcon = (p: P) => (
  <Base {...p}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
    <path d="m10 9 5 3-5 3z" />
  </Base>
);

/** Official WhatsApp glyph (filled). */
export function WhatsAppIcon({ size = 24, ...rest }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}
