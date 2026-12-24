// What is worth pinning is that the live competition's server, built from the
// year's private repo, never becomes a teacher server: only a checkout of the
// public repo does, and the teacher overlay is the one compose file that turns
// the teacher accounts on.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { composeFilesFor, FRONTEND_ENV, refusalFor, TEACHER_OVERLAY } from './teacher-stack.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));

describe('refusalFor', () => {
  it('lets the public repo through, cloned either way', () => {
    expect(refusalFor('https://github.com/a-gondolkodas-orome/durer-aion.git')).toBeUndefined();
    expect(refusalFor('git@github.com:a-gondolkodas-orome/durer-aion.git')).toBeUndefined();
  });

  it('refuses a checkout of any other repo, the year\'s private one above all', () => {
    // The obvious placeholder deploy-dry-run.test.mjs explains.
    const remote = 'git@github.com:a-gondolkodas-orome/durer-example-not-a-real-repo.git';
    expect(refusalFor(remote)).toMatch(/durer-example-not-a-real-repo, not a-gondolkodas-orome\/durer-aion/);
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

describe('the frontend build', () => {
  it('is told of the teacher server by variables turbo passes on', () => {
    const turbo = readFileSync(`${repoRoot}turbo.json`, 'utf8');
    expect(FRONTEND_ENV).toStrictEqual({ VITE_TEACHER_SERVER: 'on' });
    for (const name of Object.keys(FRONTEND_ENV)) expect(turbo).toMatch(new RegExp(`^\\s+"${name}",?$`, 'm'));
  });
});

describe('the compose files', () => {
  it('turn the teacher accounts on only in the teacher overlay', () => {
    expect(readFileSync(`${repoRoot}${TEACHER_OVERLAY}`, 'utf8')).toMatch(/^\s+- TEACHER_ACCOUNTS=on$/m);
    for (const file of ['docker-compose.yml', 'docker/docker-compose.dev.yml', '.env.docker.sample']) {
      expect(readFileSync(`${repoRoot}${file}`, 'utf8'), file).not.toMatch(/TEACHER_ACCOUNTS/);
    }
  });
});
