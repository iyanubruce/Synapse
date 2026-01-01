import crypto from 'crypto';
import { CookieOptions } from 'express';

import { YouVerifyCompanyResponse } from '../integrations/youverify/interfaces'; // Adjust path
import { ComplianceProfileAttributes } from '../database/models/compliance-profile'; // Adjust path
import { Types } from 'mongoose';
import { status } from '../constants/compliance-profile';

export const itemResponse = (payload: any, p0: number, message = 'success'): any => ({
  status: true,
  message,
  data: payload
});

export const cookieResponse = (secure: boolean): CookieOptions => {
  return {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  };
};

export const safeRandomBytes = (length: number): Buffer => {
  return crypto.randomBytes(length);
};
/**
 * Generate Random string (alphanumeric, numeric, alphabetic, hex)
 * @param length;
 * @param type;
 */
export const getRandomString = (_length = 15, type = 'alphanumeric', smallLettersOnly = false): string => {
  let chars;
  let string = '';

  const numbers = '0123456789';
  const charsLower = 'abcdefghijklmnopqrstuvwxyz';
  const charsUpper = charsLower.toUpperCase();
  const hexChars = 'abcdef';

  if (type === 'alphanumeric') {
    chars = numbers + (smallLettersOnly ? charsLower : charsLower + charsUpper);
  } else if (type === 'numeric') {
    chars = numbers;
  } else if (type === 'alphabetic') {
    chars = charsLower + charsUpper;
  } else if (type === 'hex') {
    chars = numbers + hexChars;
  } else {
    chars = type;
  }

  const unreadableChars = /[0OIl]/g;
  chars = chars.replace(unreadableChars, '');

  // Generate the string
  const charsLen = chars.length;
  const maxByte = 256 - (256 % charsLen);
  let length = _length;
  while (length > 0) {
    const buf = safeRandomBytes(Math.ceil((length * 256) / maxByte));
    for (let i = 0; i < buf.length && length > 0; i += 1) {
      const randomByte = buf.readUInt8(i);
      if (randomByte < maxByte) {
        string += chars.charAt(randomByte % charsLen);
        length -= 1;
      }
    }
  }

  return string;
};

/**
 * Maps YouVerify API response data to the structure expected for a ComplianceProfile.
 * It handles missing or null fields gracefully, providing default values where necessary.
 *
 * @param verificationResponse The response object from the YouVerify API.
 * @param workspaceId The Mongoose ObjectId for the associated workspace.
 * @returns A partial object conforming to ComplianceProfileAttributes.
 */
export const mapYouVerifyToComplianceProfile = (
  verificationResponse: YouVerifyCompanyResponse,
  workspaceId: Types.ObjectId
): Partial<ComplianceProfileAttributes> => {
  const { data: apiData } = verificationResponse;

  // --- Map Directors/Key Personnel ---
  // Filter for personnel with 'DIRECTOR' designation or 'PERSONS WITH SIGNIFICANT CONTROL'
  const directors = (apiData.keyPersonnel || [])
    .filter(
      (person) =>
        person.designation?.toUpperCase() === 'DIRECTOR' ||
        person.designation?.toUpperCase() === 'PERSONS WITH SIGNIFICANT CONTROL'
    )
    .map((person) => ({
      fullName: person.name || '',
      nationality: person.nationality || '',
      // Attempt to construct a date of birth, defaulting to null if parts are missing
      dateOfBirth: person.dateOfBirth
        ? new Date(person.dateOfBirth)
        : person.birthYear && person.birthMonth && person.birthDate
          ? new Date(person.birthYear, person.birthMonth - 1, person.birthDate)
          : null,
      role: person.designation || 'director' // Default role if designation is missing
    }));

  // --- Map Address ---
  // Attempt to split the main address string into components.
  // This is a basic example; YouVerify might provide more structured address data in other fields.
  const addressParts = (apiData.address || '').split(',').map((part) => part.trim());
  const street = addressParts.slice(0, -2).join(', ') || ''; // Join all but last two parts
  const city = addressParts[addressParts.length - 2] || apiData.city || '';
  const country = apiData.countryCode || apiData.country || '';

  // Note: Postal code is often not available in the main address string from CAC.
  // You might need to source this differently or leave it empty.
  const mappedAddress = {
    street,
    city,
    postalCode: '', // Default to empty string if not available
    country
  };

  // --- Map Business Type ---
  // Map the YouVerify 'typeOfEntity' to your internal format as needed.
  // This is a simplified mapping; expand based on all possible YouVerify values.
  const mapBusinessType = (type: string): string => {
    if (!type) return 'other';
    const upperType = type.toUpperCase();
    if (upperType.includes('LIMITED')) return 'private_limited';
    if (upperType.includes('LLC')) return 'llc';
    if (upperType.includes('SOLE')) return 'sole_proprietorship';
    // Add more mappings as needed
    return 'other'; // Default for unmapped types
  };

  return {
    workspaceId,
    businessName: apiData.name || '',
    registrationNumber: apiData.registrationNumber || '',
    incorporationCountry: apiData.countryCode || apiData.country || '',
    businessType: mapBusinessType(apiData.typeOfEntity),
    status: status.Verified // Assuming success if this function runs after a successful API call
  };
};

/**
 * Calculate new balance after deducting amounts in subunits from balance in dollars.
 * Ensures consistent unit conversions: subunits → dollars → balance calculation.
 *
 * @param currentBalanceInDollars - Current account balance in dollars (e.g., 100.00)
 * @param amountInSubunits - Transaction amount in subunits (e.g., 10000 = $100.00)
 * @param chargesInSubunits - Additional charges in subunits (e.g., 100 = $1.00)
 * @returns New balance in dollars, rounded to 2 decimal places
 *
 * @example
 * // Balance: $1000.00, Amount: 10000 subunits ($100.00), Charges: 100 subunits ($1.00)
 * const newBalance = calculateBalanceAfterDeduction(1000.00, 10000, 100);
 * // Returns: 899.00
 */
export const calculateBalanceAfterDeduction = (
  currentBalanceInDollars: number,
  amountInSubunits: number,
  chargesInSubunits: number = 0
): number => {
  // Add amounts in subunits first
  const totalAmountInSubunits = amountInSubunits + chargesInSubunits;

  // Convert total to dollars
  const totalAmountInDollars = totalAmountInSubunits / 100;

  // Calculate new balance
  const newBalance = currentBalanceInDollars - totalAmountInDollars;

  // Round to 2 decimal places to avoid floating point precision issues
  return Math.round(newBalance * 100) / 100;
};

/**
 * Convert subunits to dollars.
 *
 * @param amountInSubunits - Amount in subunits (e.g., 10000 = $100.00)
 * @returns Amount in dollars, rounded to 2 decimal places
 *
 * @example
 * const dollars = subunitsToDollars(10000); // Returns: 100.00
 */
export const subunitsToDollars = (amountInSubunits: number): number => {
  return Math.round((amountInSubunits / 100) * 100) / 100;
};

/**
 * Convert dollars to subunits.
 *
 * @param amountInDollars - Amount in dollars (e.g., 100.00)
 * @returns Amount in subunits (e.g., 10000)
 *
 * @example
 * const subunits = dollarsToSubunits(100.00); // Returns: 10000
 */
export const dollarsToSubunits = (amountInDollars: number): number => {
  return Math.round(amountInDollars * 100);
};
