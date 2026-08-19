import type { HttpClient } from '../client';

/** Base class exposing the shared {@link HttpClient} to resource modules. */
export abstract class ApiResource {
  protected constructor(protected readonly client: HttpClient) {}
}
