import Box from '@mui/material/Box';

const sizes = {
  'action-plus': 18,
  'button-plus': 20,
  'chevron-down': 24,
  close: 24,
  'grip-vertical': 24,
  image: 24,
  plus: 24,
};

export function AdminIcon({ name, className }: { name: keyof typeof sizes; className?: string }) {
  const size = sizes[name];
  const asset = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/admin/icons/${name}.svg`;

  return (
    <Box
      component="span"
      aria-hidden="true"
      className={className}
      sx={{
        display: 'inline-block',
        flexShrink: 0,
        width: size,
        height: size,
        bgcolor: 'currentColor',
        mask: `url("${asset}") center no-repeat`,
      }}
    />
  );
}
