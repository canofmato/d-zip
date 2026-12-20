'use client';

import '@fontsource-variable/inter';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { ThemeProvider } from '@mui/material/styles';
import adminTheme from './theme';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={adminTheme} colorSchemeNode={null}>
      <Box
        sx={{
          minHeight: '100dvh',
          bgcolor: 'background.default',
          color: 'text.primary',
          typography: 'body1',
        }}
      >
        {children}
      </Box>
    </ThemeProvider>
  );
}
