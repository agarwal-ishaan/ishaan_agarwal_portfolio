// A link ending in ?hi=Stripe greets that company before the name appears.
// Anyone can edit a link, so only short, plain names get through.
export function greeting(search) {
  const name = new URLSearchParams(search).get('hi')?.normalize('NFC').trim().replace(/\s+/g, ' ') ?? '';
  return /^[\p{L}\p{N}][\p{L}\p{N} .&'-]{0,23}$/u.test(name) ? `Hi ${name}` : '';
}
