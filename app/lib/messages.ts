/** Pre-filled WhatsApp messages. Used only once a WhatsApp number is set in content/store.ts. */
export const priceListMessage = () => "Namaste. Please send today's wholesale rates.";

export const itemMessage = (item: { name: string; brand: string; id: string }) =>
  `Namaste. Please send the rate for ${item.brand} ${item.name} (code ${item.id}).`;

export const categoryMessage = (name: string) =>
  `Namaste. Please send rates and photos for ${name.toLowerCase()}.`;
