'use client';

import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button';
import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import { AdminIcon } from './admin-icon';

export type ButtonProps = Omit<MuiButtonProps, 'variant'> & {
  appearance?: 'primary' | 'secondary';
  addIcon?: 'start' | 'end';
};

export function Button({ appearance = 'primary', addIcon, startIcon, endIcon, ...props }: ButtonProps) {
  return (
    <MuiButton
      {...props}
      variant={appearance === 'secondary' ? 'outlined' : 'contained'}
      startIcon={startIcon ?? (addIcon === 'start' && <AdminIcon name="button-plus" />)}
      endIcon={endIcon ?? (addIcon === 'end' && <AdminIcon name="button-plus" />)}
    />
  );
}

const ActionBase = styled(ButtonBase)(({ theme }) => {
  const palette = (theme.vars ?? theme).palette;

  return {
    borderRadius: theme.shape.borderRadius,
    '&.Mui-focusVisible': {
      outline: `2px solid ${palette.primary.main}`,
      outlineOffset: 2,
    },
    '&.Mui-disabled': { color: palette.action.disabled },
  };
});

const InlineAction = styled(ActionBase)(({ theme }) => {
  const palette = (theme.vars ?? theme).palette;

  return {
    ...theme.typography.body1,
    color: palette.text.secondary,
    gap: 4,
    '&[data-tone="danger"]': { color: palette.error.main },
    '&[data-tone="add"]': theme.typography.label,
    '&:hover:not(.Mui-disabled)': { textDecoration: 'underline' },
    '&.Mui-disabled[data-tone]': { color: palette.action.disabled },
  };
});

export type TextActionProps = ButtonBaseProps & {
  tone?: 'default' | 'danger' | 'add';
};

export function TextAction({ tone = 'default', children, ...props }: TextActionProps) {
  return (
    <InlineAction {...props} data-tone={tone}>
      {tone === 'add' && <AdminIcon name="action-plus" />}
      {children}
    </InlineAction>
  );
}

const ChipAction = styled(ActionBase)(({ theme }) => {
  const palette = (theme.vars ?? theme).palette;

  return {
    ...theme.typography.labelStrong,
    color: palette.text.primary,
    backgroundColor: palette.background.paper,
    border: `1px solid ${palette.border?.strong ?? palette.divider}`,
    padding: '4px 10px',
    whiteSpace: 'nowrap',
    '&:hover': { backgroundColor: palette.surface?.selected },
  };
});

export function ChipButton(props: ButtonBaseProps) {
  return <ChipAction {...props} />;
}
