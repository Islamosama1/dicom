import { useImagingStudy } from '../api/hooks';
import { fileUrl } from '../api/client';
import { DicomViewer } from './DicomViewer';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/common/ui/dialog';

export function ScanViewerModal({
  appointmentId,
  onClose,
}: {
  appointmentId: string;
  onClose: () => void;
}) {
  const studyQuery = useImagingStudy(appointmentId);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Imaging study</DialogTitle>
        </DialogHeader>

        {studyQuery.isLoading && <p role="status">Loading study…</p>}
        {studyQuery.isError && <p role="alert">No imaging study is linked to this appointment.</p>}
        {studyQuery.data && <DicomViewer fileUrl={fileUrl(studyQuery.data.id)} />}
      </DialogContent>
    </Dialog>
  );
}
