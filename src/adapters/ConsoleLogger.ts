// console-logger-adapter.ts
import type { AdapterFactory, Config } from "ams";
import { Logger } from "ams/port";

const ConsoleLogger: Logger = {
  log: (msg) => console.log(msg),
  info: (msg) => console.info(msg),
  warn: (msg) => console.warn(msg),
  error: (msg) => console.error(msg),
  start: () => {},
  stop: () => {},
};

export default (): Promise<AdapterFactory> => {
  return Promise.resolve({
    logger: async (_config: Config): Promise<Logger> => ConsoleLogger,
  });
};
