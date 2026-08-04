export const ADMIN_EMAILS = ['1233dynoop@gmail.com', 'vinaybeluga@gmail.com'];

export function isAdminUser(user: { email?: string; role?: string } | null | undefined): boolean {
  if (!user || !user.email) return false;
  const emailLower = user.email.toLowerCase().trim();
  return ADMIN_EMAILS.includes(emailLower) || user.role === 'ADMIN';
}
