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
  const digits = code.length === 1 ? '1 digit' : `${code.length} digits`;
  if (code.length < 13 && !isValidBarcode(code)) {
    return `You've typed ${digits}. Most food barcodes have 13, so check you haven't missed one.`;
  }
  if (code.length > 14) {
    return `You've typed ${digits}. Most food barcodes have 13, so check you haven't added an extra one.`;
  }
  if (!isValidBarcode(code)) {
    return "That number doesn't match a real barcode. Check each digit against the packet.";
  }
  return null;
}
