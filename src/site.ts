/** Personal details shared by every page. Edit here, not in the components. */
export const site = {
  firstName: 'Lucia',
  lastName: 'Becatti',
  /** How the name appears in author lists: it is shown in bold there. */
  authorName: 'Becatti, L.',
  email: 'lucia.becatti@unimi.it',
  phone: '+39 392 126 34 55',
  /** Publications and conferences are read from this ORCID profile at build time. */
  orcidId: '0009-0009-1295-311X',
  orcid: 'https://orcid.org/0009-0009-1295-311X',
  linkedin: 'https://www.linkedin.com/in/lucia-becatti-it/',
  /** File in public/; set to '' to hide the CV links. */
  cvPdf: 'cv.pdf',
  department: {
    url: 'https://www.di.unimi.it/',
    street: 'Via Celoria 18',
    city: '20133 Milano',
  },
} as const;

export const fullName = `${site.firstName} ${site.lastName}`;
