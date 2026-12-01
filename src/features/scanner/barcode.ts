export function cleanBarcode(input: string): string {
  return input.replace(/[\s-]/g, '');
}

export function isValidBarcode(input: string): boolean {
  const code = cleanBarcode(input);
  if (!/^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(code)) {
    return false;
  }

  const digits = code.split('').map(Number);
  const checkDigit = digits.pop()!;

  let sum = 0;
  for (let i = digits.length - 1, weight = 3; i >= 0; i--, weight = weight === 3 ? 1 : 3) {
    sum += digits[i] * weight;
  }
  return (10 - (sum % 10)) % 10 === checkDigit;
}

export function barcodeError(input: string): string | null {
  const code = cleanBarcode(input);
  if (code.length === 0) return 'Enter the number under the barcode.';
  if (!/^\d+$/.test(code)) return 'Barcodes only contain numbers.';
  if (![8, 12, 13, 14].includes(code.length)) {
    return 'Barcodes are 8, 12 or 13 digits long.';
  }
  if (!isValidBarcode(code)) return "That number doesn't look right. Check for a typo.";
  return null;
}
