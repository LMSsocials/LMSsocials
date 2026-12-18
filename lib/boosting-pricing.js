const EXCHANGE_RATE_NAIRA = 1400

// The supplier returns its rate per 1,000 actions in USD. Keep this shared by
// the catalogue and checkout so a browser can never choose its own price.
export function boostingPricePerThousandNaira(providerRateUsd) {
  const providerRate = Number(providerRateUsd)
  if (!Number.isFinite(providerRate) || providerRate <= 0) throw new Error('This service does not have a valid supplier price')

  return providerRate * EXCHANGE_RATE_NAIRA
}

export function boostingOrderPriceKobo(providerRateUsd, quantity, exactPricePerThousandNaira) {
  const amount = Number(quantity)
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Invalid quantity')
  const exactPrice = Number(exactPricePerThousandNaira)
  const pricePerThousand = Number.isFinite(exactPrice) && exactPrice > 0
    ? exactPrice
    : boostingPricePerThousandNaira(providerRateUsd)
  const naira = pricePerThousand * amount / 1000
  const kobo = Math.ceil(naira * 100)
  if (!Number.isSafeInteger(kobo) || kobo <= 0) throw new Error('Unable to calculate order price')
  return kobo
}

