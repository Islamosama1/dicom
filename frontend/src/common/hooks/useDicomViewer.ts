import { useEffect, useRef, useState } from 'react';
import { Enums, RenderingEngine, metaData, type Types } from '@cornerstonejs/core';
import { ensureCornerstoneInitialized } from '../lib/cornerstoneSetup';
import type { DicomMeta, DicomViewerPhase } from '../types';
import { DICOM_VIEWPORT_ID } from '../constants';

function formatDicomDate(raw?: string): string | undefined {
  if (!raw || raw.length !== 8) return undefined;
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
}

export function useDicomViewer(fileUrl: string) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const renderingEngineRef = useRef<RenderingEngine | null>(null);
  const [phase, setPhase] = useState<DicomViewerPhase>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [meta, setMeta] = useState<DicomMeta | null>(null);

  useEffect(() => {
    const imageId = `wadouri:${fileUrl}`;
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;

    async function setup() {
      setPhase('loading');
      setErrorMessage(null);
      setMeta(null);

      try {
        await ensureCornerstoneInitialized();
        if (cancelled || !containerRef.current) return;

        const renderingEngine = new RenderingEngine(
          `dicom-viewer-${Math.random().toString(36).slice(2)}`,
        );
        renderingEngineRef.current = renderingEngine;

        renderingEngine.enableElement({
          viewportId: DICOM_VIEWPORT_ID,
          type: Enums.ViewportType.STACK,
          element: containerRef.current,
          defaultOptions: { background: [0, 0, 0] },
        });

        const viewport = renderingEngine.getViewport(DICOM_VIEWPORT_ID) as Types.IStackViewport;
        await viewport.setStack([imageId]);
        if (cancelled) return;

        viewport.resetCamera();
        viewport.render();

        resizeObserver = new ResizeObserver(() => {
          renderingEngineRef.current?.resize(true, true);
        });
        resizeObserver.observe(containerRef.current);

        const series = metaData.get('generalSeriesModule', imageId);
        const study = metaData.get('generalStudyModule', imageId);
        const pixel = metaData.get('imagePixelModule', imageId);

        if (cancelled) return;
        setMeta({
          modality: series?.modality || 'Unknown',
          studyDate: formatDicomDate(study?.studyDate),
          rows: pixel?.rows,
          columns: pixel?.columns,
        });
        setPhase('ready');
      } catch (err) {
        if (cancelled) return;
        setPhase('error');
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'This file could not be displayed. It may be unsupported or corrupt.',
        );
      }
    }

    setup();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      renderingEngineRef.current?.destroy();
      renderingEngineRef.current = null;
    };
  }, [fileUrl]);

  function handleReset() {
    const renderingEngine = renderingEngineRef.current;
    if (!renderingEngine) return;
    const viewport = renderingEngine.getViewport(DICOM_VIEWPORT_ID) as Types.IStackViewport;
    viewport?.resetCamera();
    viewport?.render();
  }

  return { containerRef, phase, errorMessage, meta, handleReset };
}
