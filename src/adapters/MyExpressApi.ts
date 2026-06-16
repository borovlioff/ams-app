// express-api-adapter.ts
import type { AdapterFactory, EntitySchema, Config } from "ams";
import { EntityRepository, Logger } from "ams/port";
import express from "express";

const createExpressApiAdapter = async (): Promise<AdapterFactory> => {
  return {
    api: async (
      schema: EntitySchema,
      repository: EntityRepository,
      logger: Logger,
      config: Config
    ) => {
      const app = express();
      app.use(express.json());

      const basePath = config.API_BASE_PATH || "/api";

      // GET /:id
      app.get(`${basePath}/:id`, async (req, res) => {
        try {
          const entity = await repository.getById(req.params.id);
          if (!entity) return res.status(404).json({ error: "Not found" });
          res.json(entity);
        } catch (e) {
          logger.error(`GET ${req.params.id} failed: ${String(e)}`);
          res.status(500).json({ error: "Internal error" });
        }
      });

      // GET /
      app.get(basePath, async (req, res) => {
        try {
          const limit = Math.min(
            parseInt(req.query.limit as string, 10) || config.DEFAULT_LIMIT,
            config.MAX_LIMIT
          );
          const offset =
            parseInt(req.query.offset as string, 10) || config.DEFAULT_OFFSET;
          const entities = await repository.getAll({ limit, offset });
          res.json(entities);
        } catch (e) {
          logger.error(`LIST failed: ${String(e)}`);
          res.status(500).json({ error: "Internal error" });
        }
      });

      // POST /
      app.post(basePath, async (req, res) => {
        try {
          const entity = req.body;
          if (!entity || typeof entity !== "object") {
            return res.status(400).json({ error: "Invalid payload" });
          }
          const created = await repository.add(entity);
          res.status(201).json(created);
        } catch (e) {
          logger.error(`CREATE failed: ${String(e)}`);
          res.status(500).json({ error: "Internal error" });
        }
      });

      // PUT /:id
      app.put(`${basePath}/:id`, async (req, res) => {
        const id = req.params.id;
        try {
          const update = { ...req.body, id };
          const result = await repository.update(update);
          if (!result) return res.status(404).json({ error: "Not found" });
          res.json(result);
        } catch (e) {
          logger.error(`UPDATE ${id} failed: ${String(e)}`);
          res.status(500).json({ error: "Internal error" });
        }
      });

      // DELETE /:id
      app.delete(`${basePath}/:id`, async (req, res) => {
        try {
          const deleted = await repository.delete(req.params.id);
          if (!deleted) return res.status(404).json({ error: "Not found" });
          res.status(204).end();
        } catch (e) {
          logger.error(`DELETE ${req.params.id} failed: ${String(e)}`);
          res.status(500).json({ error: "Internal error" });
        }
      });

      let server: any = null;

      return {
        start: async (port: number) => {
          return new Promise<void>((resolve) => {
            server = app.listen(port, () => {
              logger.info(`Express API listening on port ${port}`);
              resolve();
            });
          });
        },
        stop: async () => {
          if (server) {
            return new Promise<void>((resolve, reject) => {
              server.close((err: unknown) => {
                if (err) reject(err);
                else {
                  logger.info("Express API stopped");
                  resolve();
                }
              });
            });
          }
        },
      };
    },
  };
};

export default () => Promise.resolve(createExpressApiAdapter());
