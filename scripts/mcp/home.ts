import { homedir } from "node:os";
import { join } from "node:path";

export const home = process.env.PHAROS_HOME || join(homedir(), ".local", "share", "pharos-mcp");
