import { Pet } from './Pet';

describe('Pet', () => {
  it('valida los datos obligatorios y la edad', () => {
    expect(Object.keys(Pet.validate({ name: '', species: '', age: '99', breed: '', clinicalHistory: '' })).sort()).toEqual(['age', 'breed', 'name', 'species']);
    expect(Pet.validate({ name: 'Bruno', species: 'Perro', age: '4', breed: 'Labrador', clinicalHistory: '' })).toEqual({});
  });

  it('expone un resumen', () => {
    const pet = new Pet({ id: 'p1', ownerId: 'u1', name: 'Bruno', species: 'Perro', age: '4', breed: 'Labrador', clinicalHistory: '', createdAt: '' });
    expect(pet.summary).toBe('Bruno · Perro · Labrador · 4 años');
  });
});
