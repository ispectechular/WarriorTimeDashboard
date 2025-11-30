import { Student } from '../types';

export const TEACHER_EMAIL = "jritter@wawasee.k12.in.us";
export const FORM_BASE_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdHWSTMxKjkQb7xNQNnoAE9e-giaePBkhS38ZHN1DdvO63eIQ/viewform";
export const RESPONSES_URL = "https://docs.google.com/spreadsheets/d/1RtpNCZq9Xypo9HoOmkSefOVpAnIHbU39TS9vmt8bfBo/edit?gid=1881839555#gid=1881839555";

// Parsed from the provided list. 
// "warriorTimeName" is constructed as "Last, First Grade" based on the "Hollopeter, Jacob 9" example.
export const STUDENTS: Student[] = [
  // Grade 9
  { id: '1', lastName: 'Baldridge', firstName: 'Tapanga', grade: '9', warriorTimeName: 'Baldridge, Tapanga 9', details: '(SLD)*' },
  { id: '2', lastName: 'Hansen', firstName: 'David', grade: '9', warriorTimeName: 'Hansen, David 9', details: '(Eval)' },
  { id: '3', lastName: 'Hensley', firstName: 'James', grade: '9', warriorTimeName: 'Hensley, James 9', details: '(AUT)*' },
  { id: '4', lastName: 'Hollopeter', firstName: 'Jacob', grade: '9', warriorTimeName: 'Hollopeter, Jacob 9', details: '(ED)' },
  { id: '5', lastName: 'Jones', firstName: 'Aiden', grade: '9', warriorTimeName: 'Jones, Aiden 9', details: '(ED, DHH, SI)*' },
  { id: '6', lastName: 'Rohrbaugh', firstName: 'Riley', grade: '9', warriorTimeName: 'Rohrbaugh, Riley 9', details: '(ID)' },
  { id: '7', lastName: 'Schmidt', firstName: 'Reis', grade: '9', warriorTimeName: 'Schmidt, Reis 9', details: '(ED)' },
  { id: '8', lastName: 'Stephens', firstName: 'Parker', grade: '9', warriorTimeName: 'Stephens, Parker 9', details: '(ED)' },
  
  // Grade 10
  { id: '9', lastName: 'Barrus', firstName: 'Constantine', grade: '10', warriorTimeName: 'Barrus, Constantine 10', details: '(SLD)' },
  { id: '10', lastName: 'Gibson', firstName: 'Mathias', grade: '10', warriorTimeName: 'Gibson, Mathias 10', details: '(ED)' },
  { id: '11', lastName: 'Hawthorne', firstName: 'Deklan', grade: '10', warriorTimeName: 'Hawthorne, Deklan 10', details: '(ID, LI, SI)*' },
  { id: '12', lastName: 'Rasler', firstName: 'Logan', grade: '10', warriorTimeName: 'Rasler, Logan 10', details: '(AUT)' },
  { id: '13', lastName: 'Schmidt', firstName: 'Sylis', grade: '10', warriorTimeName: 'Schmidt, Sylis 10', details: '(ED)' },
  { id: '14', lastName: 'Sprague', firstName: 'Jessa', grade: '10', warriorTimeName: 'Sprague, Jessa 10', details: '(MI) *' },
  { id: '15', lastName: 'Zakutansky', firstName: 'Abigail', grade: '10', warriorTimeName: 'Zakutansky, Abigail 10', details: '(ID)*' },

  // Grade 11
  { id: '16', lastName: 'Beer', firstName: 'Robert', grade: '11', warriorTimeName: 'Beer, Robert 11', details: '(OHI)' },
  { id: '17', lastName: 'Conway', firstName: 'George', grade: '11', warriorTimeName: 'Conway, George 11', details: '(ED)' },
  { id: '18', lastName: 'Edgarton', firstName: 'Kaiyah', grade: '11', warriorTimeName: 'Edgarton, Kaiyah 11', details: '(OHI)' },
  { id: '19', lastName: 'Lumbard', firstName: 'Kaven', grade: '11', warriorTimeName: 'Lumbard, Kaven 11', details: '(AUT)*' },
  { id: '20', lastName: 'Reel', firstName: 'Brady', grade: '11', warriorTimeName: 'Reel, Brady 11', details: '(SLD)' },

  // Grade 12
  { id: '21', lastName: 'Dixon', firstName: 'Julian', grade: '12', warriorTimeName: 'Dixon, Julian 12', details: '(OHI)' },
  { id: '22', lastName: 'Fisher', firstName: 'Micheal', grade: '12', warriorTimeName: 'Fisher, Micheal 12', details: '(ED)' },
  { id: '23', lastName: 'Hatfield', firstName: 'Addison', grade: '12', warriorTimeName: 'Hatfield, Addison 12', details: '(SLD)' },
  { id: '24', lastName: 'Moreland', firstName: 'Nicholas', grade: '12', warriorTimeName: 'Moreland, Nicholas 12', details: '(ED)' },
  { id: '25', lastName: 'Perry', firstName: 'Taran', grade: '12', warriorTimeName: 'Perry, Taran 12', details: '(AUT)*' },
  { id: '26', lastName: 'Rolston', firstName: 'Tristyn', grade: '12', warriorTimeName: 'Rolston, Tristyn 12', details: '(SLD)' },
  { id: '27', lastName: 'Rush', firstName: 'Alexander', grade: '12', warriorTimeName: 'Rush, Alexander 12', details: '(ID, OHI, SI)*' },

  // Grade 12+
  { id: '28', lastName: 'Bush', firstName: 'Mya', grade: '12+', warriorTimeName: 'Bush, Mya 12+', details: '(ID)*' },
  { id: '29', lastName: 'Mikell', firstName: 'Antonio', grade: '12+', warriorTimeName: 'Mikell, Antonio 12+', details: '(ED, OHI)*' },
];