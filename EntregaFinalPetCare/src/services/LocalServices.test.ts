import { IdGenerator } from './IdGenerator';
import { LocalCatalogApi } from './LocalCatalogApi';
import { LocalStorageRepository, type KeyValueStorage } from './LocalStorageRepository';
import { PetService, PetValidationError } from './PetService';
import { ReminderService } from './ReminderService';
import { TransportService } from './TransportService';

/** Almacenamiento en memoria para no depender del navegador. */
function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe('Servicios locales', () => {
  it('el repositorio guarda, reemplaza y elimina por id', async () => {
    const repo = new LocalStorageRepository<{ id: string; v: number }>('test', memoryStorage());
    await repo.save({ id: 'a', v: 1 });
    await repo.save({ id: 'a', v: 2 });
    await repo.save({ id: 'b', v: 3 });
    expect(await repo.list()).toEqual([{ id: 'a', v: 2 }, { id: 'b', v: 3 }]);
    await repo.remove('a');
    expect(await repo.list()).toEqual([{ id: 'b', v: 3 }]);
  });

  it('el repositorio tolera datos corruptos', async () => {
    const storage = memoryStorage();
    storage.setItem('petcare:x', '{no-json');
    expect(await new LocalStorageRepository('x', storage).list()).toEqual([]);
  });

  it('PetService registra mascotas por propietario y valida', async () => {
    const service = new PetService(new LocalStorageRepository('pets', memoryStorage()));
    await service.register('u1', { name: ' Bruno ', species: 'Perro', age: '4', breed: 'Labrador', clinicalHistory: '' });
    expect((await service.listByOwner('u1')).map((p) => p.name)).toEqual(['Bruno']);
    expect(await service.listByOwner('u2')).toEqual([]);
    await expect(service.register('u1', { name: '', species: '', age: '', breed: '', clinicalHistory: '' })).rejects.toBeInstanceOf(PetValidationError);
  });

  it('PetService usa el generador de ids inyectado (polimorfismo)', async () => {
    class SequentialIds extends IdGenerator {
      #n = 0;
      override next(): string {
        this.#n += 1;
        return `pet-${this.#n}`;
      }
    }
    const service = new PetService(new LocalStorageRepository('pets', memoryStorage()), new SequentialIds());
    const pet = await service.register('u1', { name: 'Luna', species: 'Gato', age: '2', breed: 'Criolla', clinicalHistory: '' });
    expect(pet.id).toBe('pet-1');
  });

  it('IdGenerator genera identificadores distintos', () => {
    const ids = new IdGenerator();
    expect(ids.next()).not.toBe(ids.next());
  });

  it('ReminderService ordena por fecha y hora y valida', async () => {
    const service = new ReminderService(new LocalStorageRepository('reminders', memoryStorage()));
    await service.add('u1', { date: '2026-01-10', time: '15:00', title: 'B' });
    await service.add('u1', { date: '2026-01-10', time: '08:00', title: 'A' });
    expect((await service.listByOwner('u1')).map((r) => r.title)).toEqual(['A', 'B']);
    await expect(service.add('u1', { date: '2026-01-10', time: '08:00', title: ' ' })).rejects.toThrow('Describe');
  });

  it('TransportService registra solicitudes por usuario', async () => {
    const service = new TransportService(new LocalStorageRepository('tr', memoryStorage()));
    await service.request('u1', 'tr-van-luis');
    expect(await service.requestedOptionIds('u1')).toEqual(['tr-van-luis']);
    expect(await service.requestedOptionIds('u2')).toEqual([]);
  });

  it('LocalCatalogApi devuelve copias del catálogo', async () => {
    const api = new LocalCatalogApi();
    const vets = await api.getVeterinaries();
    vets[0]!.name = 'cambiado';
    expect((await api.getVeterinaries())[0]!.name).not.toBe('cambiado');
    expect(await api.getFoods()).toHaveLength(5);
    expect(await api.getTransportOptions()).toHaveLength(5);
  });
});
