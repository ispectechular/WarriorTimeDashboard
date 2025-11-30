import { Student } from '../types';
import { FORM_BASE_URL, TEACHER_EMAIL } from '../data/students';

/**
 * Builds the URL for the Warrior Time Sign Out Google Form.
 * 
 * Logic adapted from the prompt requirements:
 * - Student Name: entry.1179698301
 * - Year: entry.137051792_year
 * - Month: entry.137051792_month
 * - Day: entry.137051792_day
 * - Priority: entry.1124827793 (Default: "Low Priority")
 * - Email: emailAddress (Hidden field)
 * 
 * @param student The student object
 * @param date The date to pre-fill (defaults to now if not provided)
 */
export function buildWarriorTimeUrl(student: Student, date: Date = new Date()): string {
  if (!student.warriorTimeName) return '#';

  // Note: getMonth() is 0-indexed, so we add 1.
  const params = new URLSearchParams({
    "entry.1179698301": student.warriorTimeName,
    "entry.137051792_year": String(date.getFullYear()),
    "entry.137051792_month": String(date.getMonth() + 1),
    "entry.137051792_day": String(date.getDate()),
    "entry.1124827793": "Low Priority",
    "emailAddress": TEACHER_EMAIL,
  });

  // embedded=true is important for iframe usage to reduce chrome
  return `${FORM_BASE_URL}?usp=pp_url&embedded=true&${params.toString()}`;
}

/**
 * Returns the URL for a blank form (no pre-filled data).
 */
export function getBlankFormUrl(): string {
  // We still include embedded=true for the modal view
  return `${FORM_BASE_URL}?usp=pp_url&embedded=true`;
}