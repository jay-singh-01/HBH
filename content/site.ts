/**
 * Site-wide settings. Edit freely: every component reads from here.
 * Anything left empty is hidden on the live site.
 */
export const site = {
  brandName: "Hinglaj Bags",
  /**
   * Unbranded and private-label stock is shown under this name.
   * TODO: confirm the owner is happy with this name (it is used by scripts too).
   */
  houseLabel: "Hinglaj Select",
  /** TODO: the real domain once bought, e.g. "hinglajbags.in". SITE_URL (env) is used for links. */
  domain: "",
  defaultLanguage: "en" as const,
  /** Social handles: full profile URLs. Icons only appear for filled-in entries. */
  social: {
    instagram: "",
    facebook: "",
    youtube: "",
  },
  /**
   * Supplier ids (see suppliers.ts) we are an authorised dealer for.
   * The "Authorised dealer" badge appears only for brands listed here.
   */
  authorisedDealerFor: [] as string[],
  /** Set to true only if logo printing on corporate bags is really offered. */
  logoPrintingOffered: false,
  /** Leave false unless the owner wants religious imagery on the site. */
  religiousImagery: false,
} as const;

export type Site = typeof site;
