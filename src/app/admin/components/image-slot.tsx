'use client';

import { useRef, type DragEvent, type KeyboardEvent } from 'react';
import Image from 'next/image';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import { AdminIcon } from './admin-icon';

type AddSlotProps = {
  variant: 'add-thumbnail' | 'add-preview';
  label?: string;
  disabled?: boolean;
  onSelect: (files: File[]) => void;
};

type MoveTarget = { id: string } | { direction: 'previous' | 'next' };

type PreviewTileProps = {
  variant: 'preview';
  src: string;
  alt: string;
  onRemove?: () => void;
  reorder?: {
    id: string;
    group: string;
    onMove: (sourceId: string, target: MoveTarget) => void;
  };
};

export type ImageSlotProps = AddSlotProps | PreviewTileProps;

const AddButton = styled(ButtonBase)(({ theme }) => {
  const palette = (theme.vars ?? theme).palette;

  return {
    border: `1px solid ${palette.border?.default ?? palette.divider}`,
    borderRadius: theme.shape.borderRadius,
    backgroundColor: palette.background.paper,
    color: palette.text.primary,
    '&:hover': { backgroundColor: palette.surface?.selected },
    '&.Mui-disabled': { color: palette.action.disabled },
    '&.Mui-focusVisible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: 2 },
  };
});

const TileAction = styled(IconButton)(({ theme }) => {
  const palette = (theme.vars ?? theme).palette;

  return {
    position: 'absolute',
    top: 0,
    padding: 3,
    borderRadius: theme.shape.borderRadius,
    backgroundColor: palette.background.paper,
    color: palette.text.primary,
    '&:hover': { backgroundColor: palette.surface?.selected },
    '&.Mui-focusVisible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: -2 },
  };
});

const PreviewImage = styled(Image)({ display: 'block', objectFit: 'cover' });

function AddSlot({ variant, label, disabled, onSelect }: AddSlotProps) {
  const input = useRef<HTMLInputElement>(null);
  const thumbnail = variant === 'add-thumbnail';

  return (
    <>
      <AddButton
        type="button"
        aria-label={label ?? (thumbnail ? '대표 이미지 추가' : '미리보기 이미지 추가')}
        disabled={disabled}
        onClick={() => input.current?.click()}
        sx={{ width: thumbnail ? 200 : 160, height: thumbnail ? 100 : 80 }}
      >
        <AdminIcon name={thumbnail ? 'image' : 'plus'} />
      </AddButton>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={!thumbnail}
        disabled={disabled}
        hidden
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = '';
          if (files.length) onSelect(files);
        }}
      />
    </>
  );
}

function PreviewTile({ src, alt, onRemove, reorder }: PreviewTileProps) {
  const dragType = reorder && `application/x-dzip-image-${encodeURIComponent(reorder.group).toLowerCase()}`;

  function allowDrop(event: DragEvent) {
    return dragType && event.dataTransfer.types.includes(dragType);
  }

  function moveWithKeyboard(event: KeyboardEvent) {
    const direction = {
      ArrowLeft: 'previous',
      ArrowUp: 'previous',
      ArrowRight: 'next',
      ArrowDown: 'next',
    } as const;
    const target = direction[event.key as keyof typeof direction];
    if (!reorder || !target) return;

    event.preventDefault();
    reorder.onMove(reorder.id, { direction: target });
  }

  return (
    <Box
      sx={{ position: 'relative', width: 160, height: 80, overflow: 'hidden', borderRadius: 1, bgcolor: 'action.disabledBackground' }}
      onDragOver={(event) => {
        if (!allowDrop(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      }}
      onDrop={(event) => {
        if (!reorder || !dragType || !allowDrop(event)) return;
        event.preventDefault();
        const sourceId = event.dataTransfer.getData(dragType);
        if (sourceId && sourceId !== reorder.id) reorder.onMove(sourceId, { id: reorder.id });
      }}
    >
      <PreviewImage src={src} alt={alt} width={160} height={80} unoptimized draggable={false} />
      {reorder && dragType && (
        <TileAction
          type="button"
          aria-label={alt ? `${alt} 순서 변경` : '이미지 순서 변경'}
          aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
          draggable
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData(dragType, reorder.id);
          }}
          onKeyDown={moveWithKeyboard}
          sx={{ left: 0, cursor: 'grab' }}
        >
          <AdminIcon name="grip-vertical" />
        </TileAction>
      )}
      {onRemove && (
        <TileAction type="button" aria-label={alt ? `${alt} 이미지 삭제` : '이미지 삭제'} onClick={onRemove} sx={{ right: 0 }}>
          <AdminIcon name="close" />
        </TileAction>
      )}
    </Box>
  );
}

export function ImageSlot(props: ImageSlotProps) {
  return props.variant === 'preview' ? <PreviewTile {...props} /> : <AddSlot {...props} />;
}
