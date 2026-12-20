'use client';

import { useId, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import MuiTabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { styled } from '@mui/material/styles';

const TabList = styled(MuiTabs)(({ theme }) => ({
  minHeight: 46,
  '& .MuiTabs-list': { gap: 80 },
  '& .MuiTabs-indicator': { backgroundColor: (theme.vars ?? theme).palette.border?.interactive },
  [theme.breakpoints.down('sm')]: {
    '& .MuiTabs-list': { gap: 24 },
  },
}));

const AdminTab = styled(Tab)(({ theme }) => {
  const palette = (theme.vars ?? theme).palette;

  return {
    ...theme.typography.body1,
    fontSize: '1.25rem',
    lineHeight: 1.3,
    color: palette.text.placeholder,
    minHeight: 46,
    minWidth: 0,
    padding: '10px 0',
    textTransform: 'none',
    '&.Mui-selected': { color: palette.text.primary },
    '&.Mui-disabled': { color: palette.action.disabled },
    '&.Mui-focusVisible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: -2 },
  };
});

export type TabsProps = {
  label: string;
  items: readonly {
    value: string;
    label: ReactNode;
    panel: ReactNode;
    disabled?: boolean;
  }[];
  value: string;
  onChange: (value: string) => void;
};

export function Tabs({ label, items, value, onChange }: TabsProps) {
  const id = useId();

  return (
    <>
      <TabList
        aria-label={label}
        variant="scrollable"
        scrollButtons="auto"
        value={value}
        onChange={(_, nextValue: string) => onChange(nextValue)}
      >
        {items.map((item, index) => (
          <AdminTab
            key={item.value}
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            value={item.value}
            label={item.label}
            disabled={item.disabled}
          />
        ))}
      </TabList>
      {items.map((item, index) => (
        <Box
          key={item.value}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={item.value !== value}
          tabIndex={0}
        >
          {item.panel}
        </Box>
      ))}
    </>
  );
}
