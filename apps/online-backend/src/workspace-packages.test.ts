import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The packages have no build: every workspace compiles their source, reached
// through each package's exports map. A target anywhere else would give a
// package a second way in, which can be missing or out of date (#418).
const packagesDir = join(__dirname, "..", "..", "..", "packages");
const packages = readdirSync(packagesDir).filter(name => existsSync(join(packagesDir, name, "package.json")));

function targetsOf(name: string): [subpath: string, target: unknown][] {
  const manifest = JSON.parse(readFileSync(join(packagesDir, name, "package.json"), "utf8")) as {
    exports?: Record<string, unknown>;
  };
  return Object.entries(manifest.exports ?? {});
}

it("finds the packages", () => {
  expect(packages).toEqual(expect.arrayContaining(["game", "problem-bank", "schemas"]));
});

describe.each(packages)("the %s package", (name) => {
  it("exports its source files and nothing else", () => {
    const targets = targetsOf(name);
    expect(targets.length, "no exports map: any file of the package can be imported").toBeGreaterThan(0);

    for (const [subpath, target] of targets) {
      // "." is index.ts, "./bot" is bot.ts, "./banks/*" is every file of banks/.
      expect(target).toBe(subpath === "." ? "./index.ts" : `${subpath}.ts`);
      const path = join(packagesDir, name, String(target));
      const found = path.endsWith("*.ts")
        ? readdirSync(join(path, "..")).some(file => file.endsWith(".ts"))
        : existsSync(path);
      expect(found, `${name} exports "${subpath}" from ${String(target)}`).toBe(true);
    }
  });
});
