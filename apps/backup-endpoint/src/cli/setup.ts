// `npm run backup:setup -- --page-origin https://… --budget-email …`: creates the
// backup endpoint's stack, once, or updates it to this checkout.
// docs/DEPLOYMENT.md § The backup round's endpoint.
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { aws, AwsError, readStack } from './aws.ts';
import { Refusal } from './prepare.ts';
import { deploy, refusals } from './setup_stack.ts';

async function main() {
  const { values } = parseArgs({ options: {
    stack: { type: 'string', default: 'durer-backup' },
    'page-origin': { type: 'string' }, 'budget-email': { type: 'string' }, 'budget-usd': { type: 'string' },
    'url-generation': { type: 'string' },
  } });
  const options = {
    PageOrigin: values['page-origin'], BudgetEmail: values['budget-email'], BudgetUsd: values['budget-usd'],
    UrlGeneration: values['url-generation'],
  };
  const { Account } = JSON.parse(aws(['sts', 'get-caller-identity', '--output', 'json'])) as { Account: string };
  const region = process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? configuredRegion();
  if (!region) throw new Refusal('Nincs beállítva AWS régió: aws configure, vagy az AWS_REGION környezeti változó.');

  const creating = readStack(aws, values.stack) === undefined;
  const errors = creating ? refusals(aws, options) : [];
  if (errors.length > 0) throw new Refusal(errors.join('\n'));

  const prompt = createInterface({ input: process.stdin, output: process.stderr });
  const answer = await prompt.question(`${values.stack} stack ${creating ? 'létrehozása' : 'frissítése'} a(z) ${Account} fiókban, `
    + `${region} régióban. Mehet? (i/N) `);
  prompt.close();
  if (answer.trim().toLowerCase() !== 'i') throw new Refusal('Nem történt semmi.');

  console.error('Néhány percig tart…');
  const stack = deploy(aws, values.stack, Account, region, options, creating);
  console.log(`VITE_BACKUP_LOGIN_URL=${stack.loginUrl}\nVITE_BACKUP_UPLOAD_URL=${stack.uploadUrl}`);
}

function configuredRegion(): string {
  try {
    return aws(['configure', 'get', 'region']).trim();
  } catch {
    // The CLI exits with 1 and says nothing when none is set.
    return '';
  }
}

main().catch((error: unknown) => {
  const known = error instanceof Refusal || error instanceof AwsError
    || (error instanceof TypeError && 'code' in error && String(error.code).startsWith('ERR_PARSE_ARGS'));
  console.error(known ? error.message : error);
  process.exitCode = 1;
});
