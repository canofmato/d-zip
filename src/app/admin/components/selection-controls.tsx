'use client';

import Box from '@mui/material/Box';
import MuiCheckbox, { type CheckboxProps as MuiCheckboxProps } from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch, { type SwitchProps } from '@mui/material/Switch';
import { styled } from '@mui/material/styles';
import Check from '@mui/icons-material/Check';
import Remove from '@mui/icons-material/Remove';

const AdminSwitch = styled(Switch)(({ theme }) => {
  const palette = (theme.vars ?? theme).palette;

  return {
    width: 45,
    height: 44,
    padding: '10px 0',
    '& .MuiSwitch-track': {
      borderRadius: 12,
      backgroundColor: palette.control?.off,
      opacity: 1,
    },
    '& .MuiSwitch-switchBase': {
      width: '100%',
      justifyContent: 'flex-start',
      padding: '13px 3px',
      '&.Mui-checked': {
        transform: 'none',
        '& .MuiSwitch-thumb': {
          transform: 'translateX(21px)',
          backgroundColor: palette.primary.contrastText,
        },
        '& + .MuiSwitch-track': { backgroundColor: palette.primary.main, opacity: 1 },
      },
      '&.Mui-disabled + .MuiSwitch-track': { opacity: 0.5 },
      '&.Mui-focusVisible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: -2 },
    },
    '& .MuiSwitch-thumb': {
      width: 18,
      height: 18,
      boxShadow: 'none',
      backgroundColor: palette.common.white,
      transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shortest }),
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    },
  };
});

export type ToggleProps = Omit<SwitchProps, 'slotProps' | 'size' | 'edge'> & { label: string };

export function Toggle({ label, ...props }: ToggleProps) {
  return <AdminSwitch {...props} slotProps={{ input: { role: 'switch', 'aria-label': label } }} />;
}

const CheckboxIcon = styled('span')(({ theme }) => {
  const palette = (theme.vars ?? theme).palette;

  return {
    boxSizing: 'border-box',
    display: 'grid',
    placeItems: 'center',
    width: 16,
    height: 16,
    border: `1px solid ${palette.text.placeholder ?? palette.text.secondary}`,
    borderRadius: theme.shape.borderRadius,
    '&[data-checked]': {
      borderColor: palette.primary.main,
      backgroundColor: palette.primary.main,
      color: palette.primary.contrastText,
    },
    '.Mui-disabled &': { opacity: 0.5 },
  };
});

const CheckboxControl = styled(MuiCheckbox)(({ theme }) => ({
  padding: 0,
  '&.Mui-focusVisible': {
    outline: `2px solid ${(theme.vars ?? theme).palette.primary.main}`,
    outlineOffset: 3,
  },
}));

export type CheckboxProps = Omit<MuiCheckboxProps, 'icon' | 'checkedIcon' | 'indeterminateIcon'> & {
  label: string;
};

export function Checkbox({ label, ...props }: CheckboxProps) {
  return (
    <FormControlLabel
      sx={{ m: 0, gap: 1, minHeight: 24 }}
      label={<Box component="span" sx={{ typography: 'label', color: props.disabled ? 'action.disabled' : 'text.secondary' }}>{label}</Box>}
      control={
        <CheckboxControl
          {...props}
          icon={<CheckboxIcon />}
          checkedIcon={<CheckboxIcon data-checked><Check sx={{ fontSize: 12 }} /></CheckboxIcon>}
          indeterminateIcon={<CheckboxIcon data-checked><Remove sx={{ fontSize: 12 }} /></CheckboxIcon>}
        />
      }
    />
  );
}
