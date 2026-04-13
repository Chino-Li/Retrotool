import { Sidebar } from '../components/sidebar/Sidebar';
import { ExperienceCurveCanvas } from '../components/curve/ExperienceCurveCanvas';

export default function App() {
  return (
    <div
      style={{ marginLeft: '76px', marginTop: '76px', minWidth: '1280px', width: '1280px' }}
      className="flex min-h-screen"
    >
      <Sidebar />
      <main style={{ width: '1080px' }} className="flex flex-col overflow-y-auto px-8 py-6">
        <ExperienceCurveCanvas />
      </main>
    </div>
  );
}
