import { useDirectionEffect } from "./hooks/useDirectionEffect";
import { TopBar } from "./components/TopBar";
import { JobCardBoard } from "./components/JobCardBoard";

export function App() {
  useDirectionEffect();

  return (
    <div className="flex h-full min-h-screen flex-col bg-slate-50 text-navy">
      <TopBar />
      <JobCardBoard />
    </div>
  );
}
