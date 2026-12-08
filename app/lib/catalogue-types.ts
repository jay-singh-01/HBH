import type { ImageInfo } from "./images";

export interface Item {
  id: string;
  name: string;
  brand: string;
  supplier: string;
  category: string;
  colours: string[];
  sizes: string[];
  inStock: boolean;
  featured: boolean;
  alt: string;
  img?: ImageInfo;
}

/** A compact list for pickers (bulk builder, quiz): no images, no filters. */
export interface ItemLite {
  id: string;
  name: string;
  brand: string;
  category: string;
  house: boolean;
  featured: boolean;
  img?: ImageInfo;
}
