// @ts-check
import { randomUUID } from 'node:crypto';
import { HttpError } from '../core/HttpError.mjs';
import { RequestBody } from '../core/RequestBody.mjs';

/**
 * Clase base (plantilla) para los recursos que pertenecen a un usuario:
 * mascotas, recordatorios y solicitudes de transporte.
 *
 * Define el flujo común (listar los del usuario, crear, eliminar) y deja a cada
 * subclase solo lo que cambia: la validación y el orden (patrón Template Method).
 * El `ownerId` SIEMPRE se toma del token, nunca del cuerpo: un usuario no puede
 * leer ni escribir datos de otro.
 */
export class OwnedResourceModule {
  /** @protected */ db;
  #collection;
  #path;

  /**
   * @param {import('../core/JsonDatabase.mjs').JsonDatabase} db
   * @param {string} collection Colección en la base de datos.
   * @param {string} path Ruta REST, p. ej. `/api/mascotas`.
   */
  constructor(db, collection, path) {
    this.db = db;
    this.#collection = collection;
    this.#path = path;
  }

  /** @param {import('../core/Router.mjs').Router} router */
  register(router) {
    router
      .add('GET', this.#path, ({ identity }) => ({ body: this.list(identity?.userId ?? '') }), { auth: true })
      .add('POST', this.#path, async ({ req, identity }) => ({ status: 201, body: this.create(identity?.userId ?? '', await RequestBody.read(req)) }), { auth: true })
      .add('DELETE', `${this.#path}/:id`, ({ params, identity }) => this.#delete(identity?.userId ?? '', params.id ?? ''), { auth: true });
  }

  /** @param {string} ownerId */
  list(ownerId) {
    return this.sort(this.db.all(this.#collection).filter((item) => item.ownerId === ownerId));
  }

  /**
   * @param {string} ownerId
   * @param {RequestBody} body
   */
  create(ownerId, body) {
    const fields = this.validate(body);
    return this.db.upsert(this.#collection, { ...fields, id: randomUUID(), ownerId, createdAt: new Date().toISOString() });
  }

  /** @param {string} ownerId @param {string} id */
  #delete(ownerId, id) {
    const removed = this.db.remove(this.#collection, (item) => item.id === id && item.ownerId === ownerId);
    if (removed === 0) throw HttpError.notFound();
    return { status: 204 };
  }

  /**
   * Valida el cuerpo y devuelve solo los campos permitidos (lista blanca).
   * @abstract
   * @param {RequestBody} _body
   * @returns {Record<string, unknown>}
   */
  validate(_body) {
    throw new Error('validate() es abstracto');
  }

  /**
   * Orden de la colección (por defecto: más antiguos primero).
   * @param {any[]} items
   */
  sort(items) {
    return items.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  }
}

/** HU 02: datos básicos de la mascota (nombre, especie, edad) + raza e historia clínica del prototipo. */
export class PetsModule extends OwnedResourceModule {
  /** @param {import('../core/JsonDatabase.mjs').JsonDatabase} db */
  constructor(db) {
    super(db, 'pets', '/api/mascotas');
  }

  /** @param {RequestBody} body */
  validate(body) {
    const age = String(body.value('age') ?? '').trim();
    const ageNumber = Number(age);
    if (!age || Number.isNaN(ageNumber) || ageNumber < 0 || ageNumber > 40) throw HttpError.badRequest('Edad en años (0 a 40).');
    return {
      name: body.requireText('name', 'Ingresa el nombre.', 60),
      species: body.requireText('species', 'Ingresa el tipo de mascota.', 40),
      age,
      breed: body.requireText('breed', 'Ingresa la raza.', 60),
      clinicalHistory: body.optionalText('clinicalHistory', 500),
    };
  }
}

/** HU 06: recordatorios con fecha, hora, lugar y descripción de la cita. */
export class RemindersModule extends OwnedResourceModule {
  /** @param {import('../core/JsonDatabase.mjs').JsonDatabase} db */
  constructor(db) {
    super(db, 'reminders', '/api/recordatorios');
  }

  /** @param {RequestBody} body */
  validate(body) {
    const date = String(body.value('date') ?? '');
    const time = String(body.value('time') ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw HttpError.badRequest('Selecciona un día del calendario.');
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw HttpError.badRequest('Indica la hora.');
    return {
      date,
      time,
      title: body.requireText('title', 'Describe el recordatorio.', 120),
      place: body.optionalText('place', 120),
    };
  }

  /** Orden cronológico (fecha + hora). @param {any[]} items */
  sort(items) {
    return items.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }
}

/** HU 04: solicitud ("adquirir") de un servicio de transporte existente en el catálogo. */
export class TransportRequestsModule extends OwnedResourceModule {
  /** @param {import('../core/JsonDatabase.mjs').JsonDatabase} db */
  constructor(db) {
    super(db, 'transportRequests', '/api/transporte/solicitudes');
  }

  /** @param {RequestBody} body */
  validate(body) {
    const optionId = body.requireText('optionId', 'Selecciona un transportador.', 60);
    const option = this.db.find('transportOptions', (o) => o.id === optionId);
    if (!option) throw HttpError.notFound('El transportador seleccionado no existe.');
    return { optionId, status: 'solicitado', priceFrom: option.priceFrom };
  }
}
