export const bulkTiers = [
  { min: 40, rate: 0.25, label: "25% off" },
  { min: 20, rate: 0.15, label: "15% off" },
  { min: 10, rate: 0.1, label: "10% off" }
];

export function getBulkPricing(quantity, subtotal) {
  const tier = bulkTiers.find(candidate => quantity >= candidate.min) || null;
  const nextTier = [...bulkTiers].reverse().find(candidate => quantity < candidate.min) || null;
  return {
    tier,
    nextTier,
    savings: Math.round(subtotal * (tier?.rate || 0)),
    discountedSubtotal: Math.round(subtotal * (1 - (tier?.rate || 0)))
  };
}
