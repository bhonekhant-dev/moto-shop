export type Lang = "my" | "en";

export type Localized = {
  my: string;
  en: string;
};

export type PaymentMethod = "cod" | "kbzpay" | "wavepay";

export type PayAccount = {
  title: Localized;
  detail: Localized;
  accountName: string;
  accountPhone: string;
  steps: Localized;
};

export type ShopSettings = {
  name: Localized;
  tagline: Localized;
  about: Localized;
  phone: string;
  phoneTel: string;
  address: Localized;
  hours: Localized;
  cityNote: Localized;
  deliveryFee: number;
  freeDeliveryOver: number;
  adminPasscode: string;
  payments: {
    cod: { title: Localized; detail: Localized };
    kbzpay: PayAccount;
    wavepay: PayAccount;
  };
};

export type Spec = {
  label: Localized;
  value: string;
};

export type Product = {
  id: string;
  slug: string;
  category: string;
  brand: string;
  name: Localized;
  description: Localized;
  price: number;
  compareAt: number | null;
  stock: number;
  featured: boolean;
  fitment: string[];
  specs: Spec[];
  mark: string;
  icon: string;
};

export type Category = {
  id: string;
  name: Localized;
  blurb: Localized;
};

export type Fitment = {
  id: string;
  my: string;
  en: string;
};

export type Township = {
  id: string;
  my: string;
  en: string;
};

export type CartLine = {
  id: string;
  qty: number;
};

export type OrderLine = {
  id: string;
  slug: string;
  name: Localized;
  price: number;
  qty: number;
};

export type Order = {
  id: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    township: string;
    townshipLabel: string;
    address: string;
    note: string;
  };
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
};

export type CheckoutInput = {
  name: string;
  phone: string;
  township: string;
  address: string;
  note: string;
  paymentMethod: PaymentMethod | "";
  acknowledged: boolean;
};

export type FieldError =
  | "name"
  | "phone"
  | "township"
  | "address"
  | "payment"
  | "ack";

export type CheckoutErrors = Partial<Record<FieldError, FieldError>>;

export type SortKey = "featured" | "price-asc" | "price-desc" | "name";

export type BrowserDraft = {
  shop: ShopSettings | null;
  products: Product[] | null;
};
