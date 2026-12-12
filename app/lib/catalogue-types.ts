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
