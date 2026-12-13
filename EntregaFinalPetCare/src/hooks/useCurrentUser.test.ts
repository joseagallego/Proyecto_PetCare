import { renderHook } from '@testing-library/react';
import { useCurrentUser } from './useCurrentUser';

const useUserMock = vi.fn();
vi.mock('@clerk/react', () => ({ useUser: () => useUserMock() }));

describe('useCurrentUser', () => {
  it('devuelve null mientras no hay sesión', () => {
    useUserMock.mockReturnValue({ isLoaded: true, isSignedIn: false, user: null });
    const { result } = renderHook(() => useCurrentUser());
    expect(result.current).toEqual({ isLoaded: true, isSignedIn: false, user: null });
  });

  it('expone el usuario como entidad de dominio', () => {
    useUserMock.mockReturnValue({
      isLoaded: true,
      isSignedIn: true,
      user: { id: 'u1', firstName: 'Ana', lastName: 'G', imageUrl: '', primaryEmailAddress: { emailAddress: 'a@b.co' } },
    });
    const { result } = renderHook(() => useCurrentUser());
    expect(result.current.user?.displayName).toBe('Ana G');
  });
});
