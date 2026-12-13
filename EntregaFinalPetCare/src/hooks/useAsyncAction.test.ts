import { act, renderHook } from '@testing-library/react';
import { AuthError } from '../services';
import { useAsyncAction } from './useAsyncAction';

describe('useAsyncAction', () => {
  it('gestiona carga y resultado', async () => {
    const { result } = renderHook(() => useAsyncAction(async (n: number) => n * 2));
    let value: number | undefined;
    await act(async () => {
      value = await result.current.run(21);
    });
    expect(value).toBe(42);
    expect(result.current.isPending).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('normaliza el error y permite limpiarlo', async () => {
    const { result } = renderHook(() =>
      useAsyncAction(async () => {
        throw new AuthError('expired_code');
      }),
    );
    await act(async () => {
      await result.current.run();
    });
    expect(result.current.error?.code).toBe('expired_code');
    act(() => result.current.reset());
    expect(result.current.error).toBeNull();
  });

  it('ignora envíos duplicados mientras hay una petición en curso', async () => {
    let resolve!: () => void;
    const action = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const { result } = renderHook(() => useAsyncAction(action));
    await act(async () => {
      const first = result.current.run();
      void result.current.run();
      resolve();
      await first;
    });
    expect(action).toHaveBeenCalledOnce();
  });
});
