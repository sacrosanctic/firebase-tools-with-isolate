import * as clc from "colorette";
import * as path from "path";

import * as utils from "../../utils";
import { dynamicImport } from "../../dynamicImport";
import type { IsolateExports } from "isolate-package";

/**
 * Isolate the source directory and return the path to the isolated directory.
 * Config is not used yet, but I think we will use it in the future to support
 * the Firebase recommended monorepo alternative setup.
 */
export async function runIsolate(sourceDirName: string): Promise<string> {
  try {
    utils.logLabeledBullet("isolate", `Isolating the source`);
    /**
     * Use a dynamic import because isolate-package depends on ESM.
     * A normal "await import()" gets transpiled to require() so we use the
     * dynamicImport function which seems to have been created to get around
     * that exact problem. Unfortunately, when using it we loose all type
     * information so for this IsolateExports was created to be able to cast
     * the result.
     */
    const { isolate } = (await dynamicImport("isolate-package")) as IsolateExports;

    /**
     * Only set the targetPackagePath if the sourceDirName is not the current
     * working directory. By default isolate function will use the current working
     * directory and assume the monorepo root is elsewhere, but the sourceDirName
     * is given a path if we deploy from the monorepo root.
     */
    const isolateDir = await isolate(
      sourceDirName !== "."
        ? {
            targetPackagePath: path.join("./", sourceDirName),
          }
        : undefined,
    );

    utils.logLabeledBullet("isolate", `Finished isolation at ${clc.bold(isolateDir)}`);
    return isolateDir;
  } catch (err: any) {
    utils.logLabeledBullet("isolate", `Isolation failed: ${err.message}`, "error");
    throw err;
  }
}

/**
 *
 */