const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** 1450000 paise becomes "₹14,500". */
export function formatPrice(paise: number): string {
  return rupees.format(paise / 100);
}
