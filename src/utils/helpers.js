export const CATEGORIES = ['Tailoring', 'Fashion design', 'Carpentry', 'Plumbing', 'Electrical', 'Hair & beauty', 'Graphic design', 'Web development', 'Photography', 'Catering'];

/** The list endpoint may return an array or an object wrapping one; handle both. */
export const toList = (d) => (Array.isArray(d) ? d : d?.services || d?.items || d?.results || []);

export const formatNaira = (n) =>
  typeof n === 'number' ? new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n) : null;

export const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);
