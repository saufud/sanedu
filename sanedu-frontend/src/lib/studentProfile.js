export const DEFAULT_STUDENT_PROFILE = {
  id: 'std-001',
  name: 'Budi Santoso',
  email: 'budi.santoso@siswa.sch.id',
  role: 'Siswa',
};

/**
 * Extracts a short display first name from a student's full name.
 */
export function getFirstName(fullName) {
  const trimmed = String(fullName || '').trim();
  if (!trimmed) return 'Siswa';
  return trimmed.split(/\s+/)[0];
}

/**
 * Extracts a single uppercase initial character for the avatar badge.
 */
export function getAvatarInitial(fullName) {
  const trimmed = String(fullName || '').trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : 'S';
}
