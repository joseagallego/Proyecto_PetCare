import type { UserResource } from '@clerk/react/types';
import { AuthUser } from '../types';

/**
 * Traduce el UserResource de Clerk a la entidad de dominio AuthUser.
 */
export class ClerkUserMapper {
  static toDomain(user: Pick<UserResource, 'id' | 'firstName' | 'lastName' | 'primaryEmailAddress' | 'imageUrl'>): AuthUser {
    return new AuthUser({
      id: user.id,
      email: user.primaryEmailAddress?.emailAddress ?? '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      imageUrl: user.imageUrl || undefined,
    });
  }
}
