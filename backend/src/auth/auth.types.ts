export type UserRole = 'MEMBER' | 'ADMIN';

export interface AuthenticatedUser {
  sub: string;
  email: string;
  displayName: string;
  role: UserRole;
}
