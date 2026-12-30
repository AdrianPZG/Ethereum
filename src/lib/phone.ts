/** Deja un teléfono en el formato internacional que pide el envío de SMS (+525512345678). */

export interface Country { code: string; name: string; prefix: string; digits: [min: number, max: number] }

export const COUNTRIES: Country[] = [
  { code: 'MX', name: 'México', prefix: '52', digits: [10, 10] },
  { code: 'US', name: 'Estados Unidos', prefix: '1', digits: [10, 10] },
  { code: 'AR', name: 'Argentina', prefix: '54', digits: [10, 11] },
  { code: 'CL', name: 'Chile', prefix: '56', digits: [9, 9] },
  { code: 'CO', name: 'Colombia', prefix: '57', digits: [10, 10] },
  { code: 'EC', name: 'Ecuador', prefix: '593', digits: [9, 9] },
  { code: 'ES', name: 'España', prefix: '34', digits: [9, 9] },
  { code: 'GT', name: 'Guatemala', prefix: '502', digits: [8, 8] },
  { code: 'PE', name: 'Perú', prefix: '51', digits: [9, 9] },
];

/** Devuelve null si al número le faltan o le sobran dígitos. */
export function toInternational(input: string, country: Country): string | null {
  let digits = input.replace(/\D/g, '');
  const [min, max] = country.digits;
  const hasPrefix = input.trim().startsWith('+') || input.trim().startsWith('00') || digits.length > max;
  if (input.trim().startsWith('00')) digits = digits.slice(2);
  if (hasPrefix && digits.startsWith(country.prefix)) digits = digits.slice(country.prefix.length);
  else if (input.trim().startsWith('+')) return null; // trae la clave de otro país
  // En México se usaba un 1 después de la clave; ya no se marca.
  if (country.code === 'MX' && digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
  if (digits.length < min || digits.length > max) return null;
  return `+${country.prefix}${digits}`;
}
