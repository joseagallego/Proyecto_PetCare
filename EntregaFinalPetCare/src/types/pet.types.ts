/** Datos del formulario "Cuéntanos sobre tu mascota" (HU 02 / RQF 02). */
export interface PetInput {
  name: string;
  species: string;
  age: string;
  breed: string;
  clinicalHistory: string;
}

export interface PetProps extends PetInput {
  id: string;
  ownerId: string;
  createdAt: string;
}
