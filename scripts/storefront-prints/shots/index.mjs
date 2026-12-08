// Todos os prints da loja, na ordem em que são gerados. Cada feature tem o seu arquivo.
import { shots as cashbacks } from './cashbacks.mjs';
import { shots as coupon } from './coupon.mjs';
import { shots as discounts } from './discounts.mjs';
import { shots as evaluations } from './evaluations.mjs';
import { shots as gifts } from './gifts.mjs';
import { shots as leadCaptures } from './lead_captures.mjs';
import { shots as measurementGuide } from './measurement_guide.mjs';
import { shots as offers } from './offers.mjs';
import { shots as personalShopper } from './personal_shopper.mjs';
import { shots as shipping } from './shipping.mjs';
import { shots as virtualTryOn } from './virtual_try_on.mjs';
import { shots as warnme } from './warnme.mjs';

export const shots = [
  ...coupon,
  ...discounts,
  ...shipping,
  ...gifts,
  ...offers,
  ...evaluations,
  ...warnme,
  ...leadCaptures,
  ...measurementGuide,
  ...virtualTryOn,
  ...cashbacks,
  ...personalShopper,
];
