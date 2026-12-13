import { useUser } from '@clerk/react';
import { useMemo } from 'react';
import { ClerkUserMapper } from '../services';
import type { AuthUser } from '../types';

export interface CurrentUserState {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: AuthUser | null;
}

/** Estado reactivo de la sesión, expresado como entidad de dominio. */
export function useCurrentUser(): CurrentUserState {
  const { isLoaded, isSignedIn, user } = useUser();
  const authUser = useMemo(() => (user ? ClerkUserMapper.toDomain(user) : null), [user]);
  return { isLoaded, isSignedIn: Boolean(isSignedIn), user: authUser };
}
