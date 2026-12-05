import { z } from 'zod';

export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9\s]).{8,72}$/;

export const PHONE_REGEX = /^\+?[0-9\s\-()]{8,20}$/;

export function evaluatePasswordStrength(password = '') {
  const checks = {
    minLength: password.length >= 8 && password.length <= 72,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^a-zA-Z0-9\s]/.test(password),
  };
  const passedCount = Object.values(checks).filter(Boolean).length;
  let score = 0;
  if (password.length > 0) {
    if (passedCount <= 2) score = 1;
    else if (passedCount === 3) score = 2;
    else if (passedCount === 4) score = 3;
    else score = 4;
  }
  const level = score >= 4 ? 'strong' : score === 3 ? 'good' : score === 2 ? 'fair' : 'weak';
  return { checks, passedCount, score, level };
}

export function buildArtisanSignupSchema(t) {
  return z
    .object({
      fullName: z.string().trim().min(2, t('auth:validation.fullNameRequired')).max(100),
      businessName: z.string().trim().max(120).optional().or(z.literal('')),
      email: z
        .string()
        .trim()
        .min(1, t('auth:validation.emailRequired'))
        .email(t('auth:validation.emailInvalid')),
      phone: z
        .string()
        .trim()
        .min(1, t('auth:validation.phoneRequired'))
        .regex(PHONE_REGEX, t('auth:validation.phoneInvalid')),
      password: z
        .string()
        .min(1, t('auth:validation.passwordRequired'))
        .regex(STRONG_PASSWORD_REGEX, t('auth:validation.passwordWeak')),
      confirmPassword: z.string().min(1, t('auth:validation.confirmPasswordRequired')),
      category: z.string().trim().min(1, t('auth:validation.categoryRequired')),
      experienceYears: z.coerce
        .number()
        .min(0, t('auth:validation.experienceRange'))
        .max(80, t('auth:validation.experienceRange')),
      skillsText: z.string().optional().or(z.literal('')),
      clusterInfo: z.string().trim().max(120).optional().or(z.literal('')),
      address: z.string().trim().min(3, t('auth:validation.addressRequired')).max(250),
      village: z.string().trim().min(2, t('auth:validation.villageRequired')).max(100),
      district: z.string().trim().min(2, t('auth:validation.districtRequired')).max(100),
      state: z.string().trim().min(2, t('auth:validation.stateRequired')).max(100),
      profileImageUrl: z.string().optional().or(z.literal('')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('auth:validation.passwordMismatch'),
      path: ['confirmPassword'],
    });
}

export function buildSupplierSignupSchema(t) {
  return z
    .object({
      businessName: z.string().trim().min(2, t('auth:validation.businessNameRequired')).max(120),
      ownerName: z.string().trim().min(2, t('auth:validation.ownerNameRequired')).max(100),
      email: z
        .string()
        .trim()
        .min(1, t('auth:validation.emailRequired'))
        .email(t('auth:validation.emailInvalid')),
      phone: z
        .string()
        .trim()
        .min(1, t('auth:validation.phoneRequired'))
        .regex(PHONE_REGEX, t('auth:validation.phoneInvalid')),
      password: z
        .string()
        .min(1, t('auth:validation.passwordRequired'))
        .regex(STRONG_PASSWORD_REGEX, t('auth:validation.passwordWeak')),
      confirmPassword: z.string().min(1, t('auth:validation.confirmPasswordRequired')),
      businessAddress: z.string().trim().min(3, t('auth:validation.addressRequired')).max(250),
      villageOrCity: z.string().trim().min(2, t('auth:validation.villageRequired')).max(100),
      district: z.string().trim().min(2, t('auth:validation.districtRequired')).max(100),
      state: z.string().trim().min(2, t('auth:validation.stateRequired')).max(100),
      materialCategories: z.array(z.string()).min(1, t('auth:validation.materialCategoryMin')),
      businessDescription: z
        .string()
        .trim()
        .min(10, t('auth:validation.businessDescRequired'))
        .max(600),
      logoUrl: z.string().optional().or(z.literal('')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('auth:validation.passwordMismatch'),
      path: ['confirmPassword'],
    });
}

export function buildCustomerSignupSchema(t) {
  return z
    .object({
      fullName: z.string().trim().min(2, t('auth:validation.fullNameRequired')).max(100),
      email: z
        .string()
        .trim()
        .min(1, t('auth:validation.emailRequired'))
        .email(t('auth:validation.emailInvalid')),
      phone: z
        .string()
        .trim()
        .min(1, t('auth:validation.phoneRequired'))
        .regex(PHONE_REGEX, t('auth:validation.phoneInvalid')),
      password: z
        .string()
        .min(1, t('auth:validation.passwordRequired'))
        .regex(STRONG_PASSWORD_REGEX, t('auth:validation.passwordWeak')),
      confirmPassword: z.string().min(1, t('auth:validation.confirmPasswordRequired')),
      deliveryAddress: z.string().trim().min(5, t('auth:validation.deliveryAddressRequired')).max(250),
      city: z.string().trim().min(2, t('auth:validation.cityRequired')).max(100),
      district: z.string().trim().min(2, t('auth:validation.districtRequired')).max(100),
      state: z.string().trim().min(2, t('auth:validation.stateRequired')).max(100),
      profileImageUrl: z.string().optional().or(z.literal('')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('auth:validation.passwordMismatch'),
      path: ['confirmPassword'],
    });
}

export function buildSignInSchema(t) {
  return z.object({
    identifier: z.string().trim().min(1, t('auth:validation.identifierRequired')),
    password: z.string().min(1, t('auth:validation.passwordRequired')),
    rememberMe: z.boolean().optional(),
  });
}

export function buildForgotPasswordSchema(t) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, t('auth:validation.emailRequired'))
      .email(t('auth:validation.emailInvalid')),
  });
}

export function buildResetPasswordSchema(t) {
  return z
    .object({
      token: z.string().trim().min(1, t('auth:validation.tokenRequired')),
      newPassword: z
        .string()
        .min(1, t('auth:validation.passwordRequired'))
        .regex(STRONG_PASSWORD_REGEX, t('auth:validation.passwordWeak')),
      confirmPassword: z.string().min(1, t('auth:validation.confirmPasswordRequired')),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t('auth:validation.passwordMismatch'),
      path: ['confirmPassword'],
    });
}
