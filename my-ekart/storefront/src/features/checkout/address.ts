import { z } from 'zod';

/** Indian delivery address, validated the same way in the form and the action. */
export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the recipient’s name.').max(80),
  line1: z.string().trim().min(5, 'Enter the house number and street.').max(120),
  city: z.string().trim().min(2, 'Enter the city.').max(60),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code.'),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, '').replace(/^(\+91|0)/, ''))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number.')),
});

export type Address = z.infer<typeof addressSchema>;
export type AddressField = keyof Address;
export const ADDRESS_FIELDS: readonly AddressField[] = [
  'fullName',
  'line1',
  'city',
  'pincode',
  'phone',
];
