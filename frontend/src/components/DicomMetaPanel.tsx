import type { DicomMeta } from '@/common/types';

export function DicomMetaPanel({ meta }: { meta: DicomMeta }) {
  return (
    <dl className="m-0 flex flex-wrap gap-4">
      <div className="flex flex-col">
        <dt className="text-xs opacity-70">Modality</dt>
        <dd className="m-0 font-semibold">{meta.modality}</dd>
      </div>
      <div className="flex flex-col">
        <dt className="text-xs opacity-70">Study date</dt>
        <dd className="m-0 font-semibold">{meta.studyDate ?? 'Not available'}</dd>
      </div>
      <div className="flex flex-col">
        <dt className="text-xs opacity-70">Dimensions</dt>
        <dd className="m-0 font-semibold">
          {meta.rows && meta.columns ? `${meta.rows} × ${meta.columns}` : 'Not available'}
        </dd>
      </div>
    </dl>
  );
}
