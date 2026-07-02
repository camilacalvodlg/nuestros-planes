import { useEffect, useMemo, useRef } from 'react';
import type { Photo } from '../types';
import { addPhoto, deletePhoto } from '../db/repo';

/** URL de objeto con limpieza automática. */
export function useBlobUrl(blob?: Blob): string | undefined {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : undefined), [blob]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

export function PhotoThumb({ photo, onDelete }: { photo: Photo; onDelete?: () => void }) {
  const url = useBlobUrl(photo.blob);
  return (
    <div className="photo-item">
      {url && <img src={url} alt="Recuerdo" />}
      {onDelete && (
        <button className="photo-x" onClick={onDelete} aria-label="Eliminar foto">✕</button>
      )}
    </div>
  );
}

interface PhotoGridProps {
  photos: Photo[];
  planId?: number;
  tripId?: number;
  editable?: boolean;
}

/** Reduce la imagen a un tamaño razonable antes de guardarla. */
export async function compressImage(file: File, maxSide = 1400): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.82));
    return blob ?? file;
  } catch {
    return file;
  }
}

export function PhotoGrid({ photos, planId, tripId, editable }: PhotoGridProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      const blob = await compressImage(file);
      await addPhoto({ blob, planId, tripId });
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="photo-grid">
      {photos.map((ph) => (
        <PhotoThumb
          key={ph.id}
          photo={ph}
          onDelete={editable ? () => deletePhoto(ph.id!) : undefined}
        />
      ))}
      {editable && (
        <>
          <button className="photo-add" onClick={() => inputRef.current?.click()} aria-label="Agregar foto">＋</button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => onFiles(e.target.files)}
          />
        </>
      )}
    </div>
  );
}
