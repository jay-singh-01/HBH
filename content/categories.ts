/**
 * Categories. `moq` (minimum order quantity) is optional: only set it once the
 * shop confirms a real number, the chip is hidden otherwise.
 * `art` picks the placeholder illustration used until photos arrive.
 */
export type BagArt =
  "backpack" | "school" | "trolley" | "duffel" | "handbag" | "sling" | "wallet" | "laptop" | "kids";

export interface SizeRow {
  label: string;
  value: string;
}

export interface Category {
  slug: string;
  name: string;
  short: string;
  /** Three-letter code printed on the luggage tag, after HBX. */
  code: string;
  art: BagArt;
  /** Cover photo: a file name (without .jpg) in content/photos/stock/ or, later, your own photo. */
  photo?: string;
  story: string;
  sizeGuideTitle: string;
  sizeGuide: SizeRow[];
  moq?: number;
}

export const categories: Category[] = [
  {
    slug: "school-bags",
    name: "School bags",
    short: "LKG to Class 12, every size and print",
    code: "SCH",
    art: "school",
    photo: "school-1",
    story:
      "School bags for every class, from first-day nursery packs to roomy high-school backpacks with padded straps. Come before the June reopening rush, or send your list on WhatsApp and we'll keep it ready.",
    sizeGuideTitle: "Pick the size by class",
    sizeGuide: [
      { label: "Nursery – UKG", value: "10–15 L, light, small frame" },
      { label: "Class 1–4", value: "15–22 L, two compartments" },
      { label: "Class 5–8", value: "22–30 L, padded back" },
      { label: "Class 9–12", value: "28–35 L, laptop or tablet sleeve optional" },
    ],
  },
  {
    slug: "college-backpacks",
    name: "College & laptop backpacks",
    short: "Daily carry for college and coaching",
    code: "CLG",
    art: "backpack",
    photo: "college-1",
    story:
      "Backpacks for college, coaching classes and the daily bus ride, with laptop sleeves, bottle pockets and straps that hold up to a full semester.",
    sizeGuideTitle: "Match the laptop and the load",
    sizeGuide: [
      { label: "Light day use", value: "20–25 L" },
      { label: 'Laptop up to 14"', value: "25–30 L with padded sleeve" },
      { label: 'Laptop up to 15.6"', value: "30–35 L" },
      { label: "Hostel weekends", value: "35–45 L" },
    ],
  },
  {
    slug: "office-bags",
    name: "Office & laptop bags",
    short: "Messengers, briefcases, laptop sleeves",
    code: "OFC",
    art: "laptop",
    photo: "office-1",
    story:
      "Office bags for every desk: slim laptop sleeves, messengers, briefcases and executive backpacks. A good choice for corporate gifting too.",
    sizeGuideTitle: "Measure the laptop, not the screen",
    sizeGuide: [
      { label: '13–14" laptop', value: "Sleeve or slim messenger" },
      { label: '15.6" laptop', value: "Messenger or executive backpack" },
      { label: '17" laptop', value: "Large backpack or trolley briefcase" },
    ],
  },
  {
    slug: "trolley-bags",
    name: "Trolley bags & luggage sets",
    short: "Cabin, medium, large and sets of three",
    code: "TRL",
    art: "trolley",
    photo: "trolley-1",
    story:
      "Hard and soft trolleys in cabin, medium and large sizes, and matching sets of three. Popular for weddings, family trips and gifting.",
    sizeGuideTitle: "Trolley sizes (height including wheels)",
    sizeGuide: [
      { label: "Cabin", value: "about 55 cm, check your airline's limit" },
      { label: "Medium", value: "about 65–69 cm, 5–7 day trips" },
      { label: "Large", value: "about 75–79 cm, long trips or two people" },
      { label: "Set of 3", value: "cabin + medium + large, nested" },
    ],
  },
  {
    slug: "duffel-bags",
    name: "Duffel & travel bags",
    short: "Weekenders, rolling duffels, travel kits",
    code: "DUF",
    art: "duffel",
    photo: "duffel-1",
    story:
      "Duffels and travel bags for bus and train journeys, weekend trips and pilgrimages. Easy to carry, easy to stack on a rack.",
    sizeGuideTitle: "How much will you carry?",
    sizeGuide: [
      { label: "Overnight", value: "30–40 L" },
      { label: "Weekend", value: "40–55 L" },
      { label: "Week-long", value: "55–75 L, wheeled duffel" },
    ],
  },
  {
    slug: "ladies-handbags",
    name: "Ladies' handbags, slings & clutches",
    short: "Totes, slings, clutches, everyday handbags",
    code: "LDS",
    art: "handbag",
    photo: "handbag-4",
    story:
      "Handbags, totes, sling bags and clutches for daily use, office and functions. New styles come in through the year.",
    sizeGuideTitle: "Choose by what goes inside",
    sizeGuide: [
      { label: "Clutch", value: "Phone, cards, keys" },
      { label: "Sling", value: "Plus a small pouch or sunglasses" },
      { label: "Handbag", value: "Plus a bottle and a tiffin" },
      { label: "Tote", value: "Plus a tablet or files" },
    ],
  },
  {
    slug: "wallets",
    name: "Wallets & pouches",
    short: "Wallets, card holders, utility pouches",
    code: "WLT",
    art: "wallet",
    photo: "wallet-1",
    story:
      "Wallets for men and women, card holders, coin purses and zip pouches. Small items that sell all year at a shop counter.",
    sizeGuideTitle: "Wallet types",
    sizeGuide: [
      { label: "Bi-fold", value: "Classic, fits a back pocket" },
      { label: "Long wallet", value: "Notes flat, phone slot" },
      { label: "Card holder", value: "4–8 cards, slim" },
      { label: "Pouch", value: "Toiletries, chargers, documents" },
    ],
  },
  {
    slug: "kids-bags",
    name: "Kids' bags",
    short: "Character prints, tiny backpacks, tiffin bags",
    code: "KDS",
    art: "kids",
    photo: "kids-1",
    story:
      "Small, light bags for little ones: picnic packs, tiffin bags and bright printed backpacks that fit small shoulders.",
    sizeGuideTitle: "Fit for small shoulders",
    sizeGuide: [
      { label: "Age 2–4", value: "5–8 L, very light" },
      { label: "Age 4–6", value: "8–12 L" },
      { label: "Tiffin bag", value: "Box + bottle" },
    ],
  },
  {
    slug: "sports-bags",
    name: "Gym, sports & trekking bags",
    short: "Gym duffels, kit bags, rucksacks",
    code: "SPT",
    art: "duffel",
    photo: "sports-1",
    story:
      "Gym bags with shoe compartments, kit bags for cricket and football, and rucksacks for treks in the Western Ghats.",
    sizeGuideTitle: "From gym to trek",
    sizeGuide: [
      { label: "Gym bag", value: "25–35 L with shoe pocket" },
      { label: "Kit bag", value: "Long frame for bats or racquets" },
      { label: "Day trek", value: "20–30 L rucksack" },
      { label: "Multi-day trek", value: "45–65 L with hip belt" },
    ],
  },
  {
    slug: "travel-accessories",
    name: "Travel accessories",
    short: "Locks, tags, rain covers, neck pillows",
    code: "ACC",
    art: "sling",
    photo: "travel-1",
    story:
      "The small things every traveller forgets: number locks, luggage tags, rain covers, neck pillows and organiser pouches.",
    sizeGuideTitle: "Good to have",
    sizeGuide: [
      { label: "Number lock", value: "3-digit for trolleys" },
      { label: "Rain cover", value: "Match the backpack's litres" },
      { label: "Neck pillow", value: "For long bus and train journeys" },
    ],
  },
  {
    slug: "corporate-bags",
    name: "Corporate & promotional bags",
    short: "Bulk bags for companies, events and NGOs",
    code: "CRP",
    art: "laptop",
    photo: "corporate-1",
    story:
      "Bulk bags for companies, conferences, schools, NGOs and events. Tell us the quantity and the need-by date on WhatsApp and we'll suggest options.",
    sizeGuideTitle: "Plan a bulk order",
    sizeGuide: [
      { label: "Conference kit", value: "Slim messenger or tote" },
      { label: "Employee gift", value: "Laptop backpack" },
      { label: "Event giveaway", value: "Drawstring or tote" },
    ],
  },
];

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
