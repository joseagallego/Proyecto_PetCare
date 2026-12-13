import { renderHook } from '@testing-library/react';
import { ClerkAuthService } from '../services';
import { useAuthService } from './useAuthService';

const clerk = { loaded: true };
vi.mock('@clerk/react', () => ({ useClerk: () => clerk }));

describe('useAuthService', () => {
  it('crea una única instancia del servicio por instancia de Clerk', () => {
    const { result, rerender } = renderHook(() => useAuthService());
    const first = result.current;
    rerender();
    expect(first).toBeInstanceOf(ClerkAuthService);
    expect(result.current).toBe(first);
  });
});
