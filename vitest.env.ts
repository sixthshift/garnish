// Both projects' first setup (vite.config.ts). A test must never ask a real
// model. The provider's key is saved in the database (Settings › AI), and
// without `DATA_DIR` the database is the developer's own, `./data`, which may
// hold one. So before each test file `DATA_DIR` is pointed at a folder of this
// run's own, which holds nothing until a test makes it: a test that forgets
// `useTempDataDir` gets an empty database, never the developer's key.
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.DATA_DIR = join(tmpdir(), `garnish-vitest-${process.pid}`);

// The MCP connector's public address: set, it would pin every OAuth address in a test to the
// developer's own, where the tests expect the address each request reached.
delete process.env.GARNISH_PUBLIC_URL;
