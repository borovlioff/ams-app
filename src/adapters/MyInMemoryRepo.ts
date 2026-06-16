// inmemory-repo-adapter.ts
import type { AdapterFactory, Config, EntitySchema } from "ams";
import { EntityId, Entity, NewEntity } from "ams/domain";
import { EntityRepository, Logger, GetAllEntitiesParams } from "ams/port";

class InMemoryEntityRepository implements EntityRepository {
  private store = new Map<EntityId, Entity>();
  private schema: EntitySchema;
  private logger: Logger;

  constructor(schema: EntitySchema, logger: Logger) {
    this.schema = schema;
    this.logger = logger;
  }

  async connect(): Promise<void> {
    this.logger.info("InMemoryRepo: connected");
  }

  async disconnect(): Promise<void> {
    this.store.clear();
    this.logger.info("InMemoryRepo: disconnected");
  }

  async getAll(params: GetAllEntitiesParams): Promise<Entity[]> {
    const all = Array.from(this.store.values());
    return all.slice(params.offset, params.offset + params.limit);
  }

  async getById(id: EntityId): Promise<Entity | null> {
    return this.store.get(id) ?? null;
  }

  async add(entity: NewEntity): Promise<Entity> {
    const id = crypto.randomUUID();
    const fullEntity: Entity = { id, ...entity };
    this.store.set(id, fullEntity);
    this.logger.log(`Added entity ${id}`);
    return fullEntity;
  }

  async update(entity: Entity): Promise<Entity | null> {
    if (!this.store.has(entity.id)) return null;
    this.store.set(entity.id, entity);
    this.logger.log(`Updated entity ${entity.id}`);
    return entity;
  }

  async delete(id: EntityId): Promise<boolean> {
    const existed = this.store.delete(id);
    if (existed) this.logger.log(`Deleted entity ${id}`);
    return existed;
  }
}

const adapter: AdapterFactory = {
  repository: async (
    schema: EntitySchema,
    logger: Logger,
    config: Config
  ): Promise<EntityRepository> => {
    return new InMemoryEntityRepository(schema, logger);
  },
};

export default () => Promise.resolve(adapter);
