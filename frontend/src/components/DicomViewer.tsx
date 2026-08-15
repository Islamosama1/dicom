import { useDicomViewer } from '../common/hooks/useDicomViewer';
import { Button } from '@/common/ui/button';
import { cn } from '@/common/lib/utils';
import { DicomMetaPanel } from './DicomMetaPanel';

export function DicomViewer({ fileUrl }: { fileUrl: string }) {
  const { containerRef, phase, errorMessage, meta, handleReset } = useDicomViewer(fileUrl);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full bg-black">
        <div ref={containerRef} className="h-full w-full" />
        {phase === 'loading' && (
          <p
            className="absolute inset-0 m-0 flex items-center justify-center p-4 text-center text-white"
            role="status"
          >
            Loading image…
          </p>
        )}
        {phase === 'error' && (
          <p
            className={cn(
              'absolute inset-0 m-0 flex items-center justify-center p-4 text-center text-white',
              'text-red-400',
            )}
            role="alert"
          >
            {errorMessage}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {phase === 'ready' && meta && <DicomMetaPanel meta={meta} />}
        <Button type="button" variant="outline" size="sm" onClick={handleReset} disabled={phase !== 'ready'}>
          Fit / Reset view
        </Button>
      </div>
    </div>
  );
}
