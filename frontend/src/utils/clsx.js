/**
 * Minimal className utility — joins truthy strings.
 */
const clsx = (...classes) => classes.filter(Boolean).join(" ");

export default clsx;
