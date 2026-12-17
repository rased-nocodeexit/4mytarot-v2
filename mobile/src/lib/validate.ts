/** Form checks shared by the account screens (the server validates again). */
export const PASSWORD_MIN = 8;

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const isCode = (value: string) => /^\d{6}$/.test(value.trim());
