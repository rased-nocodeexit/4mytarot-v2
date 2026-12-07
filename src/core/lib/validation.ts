import { z } from 'zod';

// Contact form validation schema
export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'contact.validation.nameRequired')
    .max(100, 'contact.validation.nameTooLong'),
  email: z
    .string()
    .trim()
    .min(1, 'contact.validation.emailRequired')
    .email('contact.validation.emailInvalid')
    .max(255, 'contact.validation.emailTooLong'),
  subject: z
    .string()
    .trim()
    .min(1, 'contact.validation.subjectRequired')
    .max(200, 'contact.validation.subjectTooLong'),
  message: z
    .string()
    .trim()
    .min(10, 'contact.validation.messageTooShort')
    .max(5000, 'contact.validation.messageTooLong'),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

// Generic input sanitization - removes potential XSS patterns
export function sanitizeInput(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

// Rate limit tracking (client-side helper)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkClientRateLimit(
  key: string, 
  maxRequests: number = 5, 
  windowMs: number = 60000
): { allowed: boolean; remainingRequests: number; resetIn: number } {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remainingRequests: maxRequests - 1, resetIn: windowMs };
  }

  if (record.count >= maxRequests) {
    return { 
      allowed: false, 
      remainingRequests: 0, 
      resetIn: record.resetTime - now 
    };
  }

  record.count++;
  return { 
    allowed: true, 
    remainingRequests: maxRequests - record.count, 
    resetIn: record.resetTime - now 
  };
}

// Email validation helper
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// URL encoding helper for safe external API calls
export function encodeForUrl(value: string): string {
  return encodeURIComponent(sanitizeInput(value));
}
