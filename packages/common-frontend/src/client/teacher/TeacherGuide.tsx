import { Box, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { BORDER } from '../components/adminStyles';

// What a teacher can do on their pages (#573), in the order they do it: a
// teacher comes with a link and no other introduction. Open until they have a
// set, a line to open after that.

const stepSx = { fontSize: '14px', lineHeight: 1.5 };

export function TeacherGuide({ open }: { open: boolean }) {
  return (
    <Box component="details" open={open} sx={{ backgroundColor: '#fff', border: `1px solid ${BORDER}`, borderRadius: '8px',
      padding: '16px 24px' }}>
      <Box component="summary" sx={{ cursor: 'pointer', fontSize: '17px', fontWeight: 600 }}>Hogyan működik?</Box>
      <Stack component="ol" sx={{ margin: 0, paddingLeft: '20px', paddingTop: '12px', gap: '12px' }}>
        <Typography component="li" sx={stepSx}>
          <b>Írj feladatokat,</b> vagy válassz a szervezőkéi közül, például egy korábbi Dürer-versenyről. Minden feladatra
          a válasz egy egész szám.
        </Typography>
        <Typography component="li" sx={stepSx}>
          <b>Állíts össze belőlük egy feladatsort.</b> Ez egy váltó: a diákok egymás után kapják meg a feladatokat,
          mindegyikre háromszor válaszolhatnak, egyre kevesebb pontért. A pontozás automatikus.
        </Typography>
        <Box component="li" sx={stepSx}>
          <b>Oszd meg a diákjaiddal,</b> kétféleképpen:
          <Stack component="ul" sx={{ margin: 0, paddingLeft: '20px', paddingTop: '6px', gap: '6px' }}>
            <li>
              <b>Gyakorlás</b> (ezzel érdemes kezdeni): egyetlen linket küldesz el. Bármikor, akárhányszor megoldható, a
              diák a saját böngészőjében látja a pontjait, te nem.
            </li>
            <li>
              <b>Verseny:</b> megadod a résztvevők nevét, mindegyikük belépőkódot kap, és egyszer próbálkozhat a
              feladatsorral. Az eredményeket te is látod.
            </li>
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}
