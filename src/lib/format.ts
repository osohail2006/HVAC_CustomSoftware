export const money = (n: number) => {
  const cents = Number.isInteger(n) ? 0 : 2;
  const text = `$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: cents, maximumFractionDigits: 2 })}`;
  return n < 0 ? `-${text}` : text;
};
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
