import { MetadataFields } from './MetadataFields';
import { TimelineWindow } from './TimelineWindow';
import { AnchorList } from './AnchorList';
import { ExportPanel } from './ExportPanel';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-slate-100 pt-4">
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        {title}
      </p>
      {children}
    </div>
  );
}

export function Sidebar() {
  return (
    <aside
      style={{ width: '200px', minWidth: '200px' }}
      className="flex h-screen flex-col overflow-y-auto border-r border-slate-200 bg-[#EDE8DF] px-4 py-5"
    >
      <div className="mb-4 text-sm font-bold tracking-tight text-slate-900">RetroTool</div>

      <Section title="Session">
        <MetadataFields />
      </Section>

      <Section title="Timeline">
        <TimelineWindow />
      </Section>

      <Section title="Anchors">
        <AnchorList />
      </Section>

      <div className="mt-auto border-t border-slate-100 pt-4">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Export
        </p>
        <ExportPanel />
      </div>
    </aside>
  );
}
