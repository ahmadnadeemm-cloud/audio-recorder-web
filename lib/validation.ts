export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function passwordStrength(pw: string) {
  const p = pw.trim();
  const hasLower = /[a-z]/.test(p);
  const hasUpper = /[A-Z]/.test(p);
  const hasNumber = /[0-9]/.test(p);
  const hasSpecial = /[^A-Za-z0-9]/.test(p);

  if (p.length === 0) return { label: "", level: "none" as const };

  // weak
  if (p.length < 8) return { label: "Weak (min 8 chars)", level: "weak" as const };

  // medium
  const score = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;

  if (p.length >= 10 && score >= 3) return { label: "Strong", level: "strong" as const };
  return { label: "Medium", level: "medium" as const };
}