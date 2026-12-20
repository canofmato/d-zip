import Box from '@mui/material/Box';
import LiquidKeyboard from '@/components/LiquidKeyboard';
import { background } from '@/components/LiquidKeyboard/config';

export default function Home() {
  return (
    <Box
      component="main"
      sx={{
        display: 'grid',
        gridTemplateRows: '1fr auto 1fr',
        minHeight: '100svh',
        justifyItems: 'center',
        backgroundColor: background,
        color: '#131319',
        fontFamily: '"Helvetica Neue", Arial, sans-serif',
      }}
    >
      <Box
        component="h1"
        sx={{
          margin: 'clamp(16px, 5svh, 60px) 0 12px',
          fontSize: 'clamp(30px, 3.25vw, 46px)',
          fontWeight: 750,
          lineHeight: 1,
          letterSpacing: '-0.085em',
        }}
      >
        d-zip
      </Box>
      <LiquidKeyboard />
    </Box>
  );
}
