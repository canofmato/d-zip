import Box from '@mui/material/Box';
import LiquidKeyboard from '@/components/LiquidKeyboard';
import { background } from '@/components/LiquidKeyboard/config';
import styles from './page.module.css';

export default function Home() {
  return (
    <Box component="main" className={styles.main} sx={{ backgroundColor: background }}>
      <h1 className={styles.logo}>
        d<span>-</span>zip
      </h1>
      <LiquidKeyboard />
    </Box>
  );
}
