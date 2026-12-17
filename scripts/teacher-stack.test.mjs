// A teacher server shows teachers everything in its build, so what is worth
// pinning is that only the public repo's main, as fetched and unedited, becomes
// one, and that the teacher overlay is the one compose file that turns the
// teacher accounts on.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { composeFilesFor, refusalFor, TEACHER_OVERLAY } from './teacher-stack.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));

const HEAD = 'a'.repeat(40);
const ok = {
  remote: 'https://github.com/a-gondolkodas-orome/durer-aion.git',
  branch: 'main',
  head: HEAD,
  originMain: HEAD,
  changes: '',
};

describe('refusalFor', () => {
  it('lets the public repo\'s main through, cloned either way', () => {
    expect(refusalFor(ok)).toBeUndefined();
    expect(refusalFor({ ...ok, remote: 'git@github.com:a-gondolkodas-orome/durer-aion.git' })).toBeUndefined();
  });

  it('refuses a checkout of any other repo, the year\'s private one above all', () => {
    // The obvious placeholder deploy-dry-run.test.mjs explains.
    const remote = 'git@github.com:a-gondolkodas-orome/durer-example-not-a-real-repo.git';
    expect(refusalFor({ ...ok, remote })).toMatch(/durer-example-not-a-real-repo, not a-gondolkodas-orome\/durer-aion/);
  });

  it('refuses another branch, a main behind or ahead of origin\'s, and edits', () => {
    expect(refusalFor({ ...ok, branch: 'claude/teacher-purge' })).toMatch(/on claude\/teacher-purge/);
    expect(refusalFor({ ...ok, originMain: 'b'.repeat(40) })).toMatch(/aaaaaaa, origin's is bbbbbbb/);
    expect(refusalFor({ ...ok, changes: ' M packages/game/src/index.ts' })).toMatch(/packages\/game\/src\/index.ts/);
  });
});

describe('composeFilesFor', () => {
  it('adds the teacher overlay to the default file', () => {
    expect(composeFilesFor('ADMIN_CREDENTIALS=x\n')).toBe(`docker-compose.yml:${TEACHER_OVERLAY}`);
  });

  it('keeps the files .env.docker names, the TLS overlay of DEPLOYMENT.md § 8, quoted or not', () => {
    for (const line of ['COMPOSE_FILE=docker-compose.yml:docker-compose.tls.yml', ' COMPOSE_FILE = "docker-compose.yml:docker-compose.tls.yml"']) {
      expect(composeFilesFor(`A=1\n${line}\n`)).toBe(`docker-compose.yml:docker-compose.tls.yml:${TEACHER_OVERLAY}`);
    }
  });

  it('names the teacher overlay once, last, and ignores a commented-out line', () => {
    expect(composeFilesFor(`COMPOSE_FILE=docker-compose.yml:${TEACHER_OVERLAY}:docker-compose.tls.yml\n`))
      .toBe(`docker-compose.yml:docker-compose.tls.yml:${TEACHER_OVERLAY}`);
    expect(composeFilesFor('#COMPOSE_FILE=docker-compose.yml:docker-compose.tls.yml\n')).toBe(`docker-compose.yml:${TEACHER_OVERLAY}`);
  });
});

describe('the compose files', () => {
  it('turn the teacher accounts on only in the teacher overlay', () => {
    expect(readFileSync(`${repoRoot}${TEACHER_OVERLAY}`, 'utf8')).toMatch(/^\s+- TEACHER_ACCOUNTS=on$/m);
    for (const file of ['docker-compose.yml', 'docker-compose.dev.yml', '.env.docker.sample']) {
      expect(readFileSync(`${repoRoot}${file}`, 'utf8'), file).not.toMatch(/TEACHER_ACCOUNTS/);
    }
  });
});
