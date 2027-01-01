// Only format visible copy. Keep identifiers, URLs and form submissions intact.
export function displayText(text: string) {
  return text
    .replace(/[ۀۂ]/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/([هو])\u200c?[\u0654\u0674]/g, '$1')
    .replace(/[.۔…]+(?=[ \t]*$)/gm, '')
    .replace(/[.۔…]+[ \t]+(?=\S)/g, '، ');
}

export function productCopy(product: {
  title: string;
  shortDescription: string;
  description: string;
}) {
  return {
    title: displayText(product.title),
    shortDescription: displayText(product.shortDescription),
    description: displayText(product.description),
  };
}
