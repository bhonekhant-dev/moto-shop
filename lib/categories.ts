import type { Category, Fitment, Township } from "./types";

export const categories: Category[] = [
  {
    id: "helmets",
    name: { my: "ဦးထုပ်", en: "Helmets" },
    blurb: { my: "နေ့စဉ်စီးဖို့နဲ့ ခရီးထွက်ဖို့", en: "Daily rides and longer trips" },
  },
  {
    id: "oil",
    name: { my: "အင်ဂျင်ဆီ", en: "Engine oil" },
    blurb: { my: "စက်ဆီနဲ့ ဂီယာဆီ", en: "Engine oil and gear oil" },
  },
  {
    id: "tires",
    name: { my: "တာယာ", en: "Tires" },
    blurb: { my: "ရှေ့တာယာ၊ နောက်တာယာ", en: "Front and rear tires" },
  },
  {
    id: "chains",
    name: { my: "ချိန်း", en: "Chains" },
    blurb: { my: "ချိန်း၊ စပရက်ကတ်၊ ချိန်းဆီ", en: "Chains, sprockets, and lube" },
  },
  {
    id: "batteries",
    name: { my: "ဘက်ထရီ", en: "Batteries" },
    blurb: { my: "စက်နှိုးဘက်ထရီ", en: "Starter batteries" },
  },
  {
    id: "brakes",
    name: { my: "ဘရိတ်", en: "Brakes" },
    blurb: { my: "ပတ်၊ ရှူး၊ ဘရိတ်ဆီ", en: "Pads, shoes, and fluid" },
  },
  {
    id: "lights",
    name: { my: "မီးလုံး", en: "Lights" },
    blurb: { my: "ရှေ့မီး၊ နောက်မီး၊ အချက်ပြမီး", en: "Headlamps, tails, and signals" },
  },
  {
    id: "accessories",
    name: { my: "အပိုပစ္စည်း", en: "Accessories" },
    blurb: { my: "လက်အိတ်၊ သော့၊ ဖုန်းကွင်း", en: "Gloves, locks, mounts, and more" },
  },
];

export const fitments: Fitment[] = [
  { id: "wave", my: "Honda Wave", en: "Honda Wave" },
  { id: "dream", my: "Honda Dream", en: "Honda Dream" },
  { id: "click", my: "Honda Click", en: "Honda Click" },
  { id: "scoopy", my: "Honda Scoopy", en: "Honda Scoopy" },
  { id: "exciter", my: "Yamaha Exciter", en: "Yamaha Exciter" },
  { id: "finn", my: "Yamaha Finn", en: "Yamaha Finn" },
  { id: "fz", my: "Yamaha FZ", en: "Yamaha FZ" },
  { id: "smash", my: "Suzuki Smash", en: "Suzuki Smash" },
  { id: "universal", my: "အများစုနဲ့ကိုက်", en: "Most bikes" },
];

export const townships: Township[] = [
  { id: "kamayut", my: "ကမာရွတ်", en: "Kamayut" },
  { id: "hlaing", my: "လှိုင်", en: "Hlaing" },
  { id: "sanchaung", my: "စမ်းချောင်း", en: "Sanchaung" },
  { id: "mayangone", my: "မရမ်းကုန်း", en: "Mayangone" },
  { id: "insein", my: "အင်းစိန်", en: "Insein" },
  { id: "bahan", my: "ဗဟန်း", en: "Bahan" },
  { id: "yankin", my: "ရန်ကင်း", en: "Yankin" },
  { id: "tamwe", my: "တာမွေ", en: "Tamwe" },
  { id: "thingangyun", my: "သင်္ဃန်းကျွန်း", en: "Thingangyun" },
  { id: "south-okkalapa", my: "တောင်ဥက္ကလာပ", en: "South Okkalapa" },
  { id: "north-okkalapa", my: "မြောက်ဥက္ကလာပ", en: "North Okkalapa" },
  { id: "thaketa", my: "သာကေတ", en: "Thaketa" },
  { id: "dawbon", my: "ဒေါပုံ", en: "Dawbon" },
  { id: "pazundaung", my: "ပုဇွန်တောင်", en: "Pazundaung" },
  { id: "botataung", my: "ဗိုလ်တထောင်", en: "Botataung" },
  { id: "lanmadaw", my: "လမ်းမတော်", en: "Lanmadaw" },
  { id: "latha", my: "လသာ", en: "Latha" },
  { id: "kyauktada", my: "ကျောက်တံတား", en: "Kyauktada" },
  { id: "ahlone", my: "အလုံ", en: "Ahlone" },
  { id: "dagon", my: "ဒဂုံ", en: "Dagon" },
  { id: "mingaladon", my: "မင်္ဂလာဒုံ", en: "Mingaladon" },
  { id: "hlaingthaya", my: "လှိုင်သာယာ", en: "Hlaingthaya" },
  { id: "shwepyitha", my: "ရွှေပြည်သာ", en: "Shwepyitha" },
  { id: "dagon-east", my: "ဒဂုံမြို့သစ်အရှေ့", en: "Dagon Myothit East" },
  { id: "dagon-south", my: "ဒဂုံမြို့သစ်တောင်", en: "Dagon Myothit South" },
  { id: "dagon-north", my: "ဒဂုံမြို့သစ်မြောက်", en: "Dagon Myothit North" },
  { id: "thanlyin", my: "သန်လျင်", en: "Thanlyin" },
  { id: "other", my: "အခြား", en: "Other" },
];
