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
        component="header"
        sx={{
          margin: 'clamp(16px, 5svh, 60px) 0 12px',
          textAlign: 'center',
        }}
      >
        <Box
          component="h1"
          sx={{
            margin: 0,
            fontSize: 'clamp(30px, 3.25vw, 46px)',
            fontWeight: 750,
            lineHeight: 1,
            letterSpacing: '-0.085em',
          }}
        >
          d-zip
        </Box>
        <Box
          component="p"
          sx={{
            margin: '8px 0 0',
            color: '#666674',
            fontSize: 'clamp(13px, 1.2vw, 15px)',
            lineHeight: 1.45,
          }}
        >
          Portfolio coming soon.
        </Box>
      </Box>
      <LiquidKeyboard />
    </Box>
  );
}
