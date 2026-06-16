import { ams } from "ams";
import { userSchema } from "./schema.js";
import MyInMemoryRepo from "./adapters/MyInMemoryRepo.js";
import MyExpressApi from "./adapters/MyExpressApi.js";
import ConsoleLogger from "./adapters/ConsoleLogger.js";

// Регистрируем адаптеры
ams.registerAdapter("consolelogger", ConsoleLogger);
ams.registerAdapter("express", MyExpressApi);
ams.registerAdapter("inmemory", MyInMemoryRepo);

const service = await ams.createService(userSchema, {
  CURRENT_API: "express",
  CURRENT_DB: "inmemory",
  CURRENT_LOGGER: "consolelogger",
  API_PORT: 3000,
  API_BASE_PATH: "/users",
  PRODUCTION: false,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  DEFAULT_OFFSET: 0,
  API_HOST: "",
  CURRENT_BROKER: "",
  DB_HOST: "",
  DB_PORT: 0,
  DB_USER: "",
  DB_PASSWORD: "",
  DB_NAME: "",
});

// Запуск API
await service.api?.start(3000);
