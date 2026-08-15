import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

const enableElement = vi.fn();
const destroy = vi.fn();
const resize = vi.fn();
let setStackImpl: () => Promise<string>;

const resetCamera = vi.fn();
const viewportRender = vi.fn();

vi.mock('../../src/lib/cornerstoneSetup', () => ({
  ensureCornerstoneInitialized: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@cornerstonejs/core', () => {
  class FakeRenderingEngine {
    enableElement = enableElement;
    destroy = destroy;
    resize = resize;
    getViewport() {
      return {
        setStack: (...args: unknown[]) => setStackImpl(...(args as [])),
        resetCamera,
        render: viewportRender,
      };
    }
  }
  return {
    RenderingEngine: FakeRenderingEngine,
    Enums: { ViewportType: { STACK: 'stack' } },
    metaData: {
      get: (module: string) => {
        if (module === 'generalSeriesModule') return { modality: 'XA' };
        if (module === 'generalStudyModule') return { studyDate: '19941013' };
        if (module === 'imagePixelModule') return { rows: 512, columns: 512 };
        return undefined;
      },
    },
  };
});

// jsdom has no ResizeObserver.
class FakeResizeObserver {
  observe() {}
  disconnect() {}
}
// @ts-expect-error jsdom polyfill for tests
global.ResizeObserver = FakeResizeObserver;

import { DicomViewer } from '../../src/components/DicomViewer';

describe('DicomViewer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows a loading state, then renders modality/date/dimensions', async () => {
    setStackImpl = () => Promise.resolve('image-id');

    render(<DicomViewer fileUrl="http://localhost:3000/imaging-studies/1/file" />);

    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);

    await waitFor(() => expect(screen.getByText('XA')).toBeInTheDocument());
    expect(screen.getByText('1994-10-13')).toBeInTheDocument();
    expect(screen.getByText('512 × 512')).toBeInTheDocument();
  });

  it('shows an error state when the image fails to load', async () => {
    setStackImpl = () => Promise.reject(new Error('Unsupported transfer syntax'));

    render(<DicomViewer fileUrl="http://localhost:3000/imaging-studies/bad/file" />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unsupported transfer syntax/i);
  });
});
