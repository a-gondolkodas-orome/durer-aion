import { joinCodesIn } from './backup-build';
import { teamData } from './teamData';

test('finds a join code in a bundle, and no other number', () => {
  const code = teamData[0].join_code;
  expect(joinCodesIn(`{join_code:"${code}"}`)).toEqual([code]);
  expect(joinCodesIn('placeholder:"111-2222-333",id:"5100-0000-0001"')).toEqual([]);
});
