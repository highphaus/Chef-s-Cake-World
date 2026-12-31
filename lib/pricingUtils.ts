/** Calculates dynamic price from exact weightPrices map (or egglessWeightPrices when Eggless selected) or basePrice multiplier. */
export function getPriceForWeight(
  priceOrProduct:
    | number
    | {
        basePrice: number;
        weightPrices?: Record<string, number>;
        egglessBasePrice?: number;
        egglessWeightPrices?: Record<string, number>;
      },
  weight: string,
  overrideBasePrice?: number,
  isEggless?: boolean
): number {
  const productObj = typeof priceOrProduct === 'number' ? null : priceOrProduct;
  const activeWeightMap =
    isEggless && productObj?.egglessWeightPrices
      ? productObj.egglessWeightPrices
      : productObj?.weightPrices;
  const eggAwareBase =
    isEggless && typeof productObj?.egglessBasePrice === 'number' && productObj.egglessBasePrice > 0
      ? productObj.egglessBasePrice
      : productObj
      ? productObj.basePrice
      : Number(priceOrProduct);
  const rawBase =
    isEggless && productObj?.egglessWeightPrices && typeof overrideBasePrice === 'number'
      ? eggAwareBase
      : overrideBasePrice ?? eggAwareBase;
  const base = Number(rawBase) || 0;
  const lower = String(weight || '').toLowerCase().trim();

  if (activeWeightMap) {
    const exactMatch = activeWeightMap[weight];
    const normalizedMatch =
      exactMatch ??
      (lower.includes('piece')
        ? activeWeightMap['1 Piece'] ?? activeWeightMap['Piece']
        : lower.includes('400')
        ? activeWeightMap['400g']
        : lower.includes('800')
        ? activeWeightMap['800g']
        : lower.includes('500') || lower.includes('0.5')
        ? activeWeightMap['500g'] ?? activeWeightMap['0.5 kg']
        : lower === '1 kg' || lower === '1kg'
        ? activeWeightMap['1 kg'] ?? activeWeightMap['1kg']
        : undefined);

    if (typeof normalizedMatch === 'number' && normalizedMatch > 0) {
      if (
        !isEggless &&
        typeof overrideBasePrice === 'number' &&
        productObj &&
        productObj.basePrice > 0 &&
        overrideBasePrice !== productObj.basePrice
      ) {
        return Math.round((normalizedMatch * overrideBasePrice) / productObj.basePrice);
      }
      return normalizedMatch;
    }
  }

  if (lower.includes('1 slice') || lower.includes('1 piece') || lower.includes('1 cup') || lower.includes('1 jar')) return base;
  if (lower.includes('box of 2') || lower.includes('pack of 2')) return Math.round(base * 1.95);
  if (lower.includes('box of 4') || lower.includes('pack of 4')) return Math.round(base * 3.8);
  if (lower.includes('box of 6')) return Math.round(base * 5.5);
  if (lower.includes('box of 12')) return Math.round(base * 10.5);

  if (lower.includes('500') || lower.includes('0.5')) return base;
  if (lower.includes('1.5')) return Math.round(base * 2.8);
  if (lower.includes('1')) return Math.round(base * 1.9);
  if (lower.includes('2')) return Math.round(base * 3.6);
  if (lower.includes('3')) return Math.round(base * 5.2);
  if (lower.includes('4')) return Math.round(base * 6.8);
  if (lower.includes('5')) return Math.round(base * 8.4);
  return base;
}
