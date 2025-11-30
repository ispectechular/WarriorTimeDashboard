export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade: string; // String to handle "12+"
  warriorTimeName: string; // The exact string required by the Google Form dropdown
  details?: string; // Optional details like (SLD), (ED), etc.
}
