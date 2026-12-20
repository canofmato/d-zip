'use client';

import type { ReactNode } from 'react';
import MuiTextField, { type TextFieldProps as MuiTextFieldProps } from '@mui/material/TextField';

export type TextFieldProps = Omit<MuiTextFieldProps<'outlined'>, 'variant'>;

export function TextField(props: TextFieldProps) {
  return <MuiTextField {...props} variant="outlined" />;
}

export type FormFieldProps = TextFieldProps & { label: NonNullable<ReactNode> };

export function FormField(props: FormFieldProps) {
  return <TextField {...props} />;
}
