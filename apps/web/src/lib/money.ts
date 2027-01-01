// The API keeps money in poisha: 1250 taka = 125000. Forms and pages show taka.
const formatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export const formatPrice = (poisha: number) => `৳${formatter.format(poisha / 100)}`;

export const toTaka = (poisha: number) => String(poisha / 100);

// An empty field gives NaN, so the schema shows "Enter a price"
export const toPoisha = (taka: string) => Math.round(toNumber(taka) * 100);

export const toNumber = (text: string) => (text.trim() === "" ? NaN : Number(text));
