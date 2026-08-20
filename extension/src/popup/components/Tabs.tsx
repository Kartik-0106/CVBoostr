import { TABS } from "../../shared/constants";
import { TabId } from "../lib/types";

interface Props {
  active: TabId;
  onChange: (tab: TabId) => void;
}

export function Tabs({ active, onChange }: Props) {
  return (
    <div className="sticky top-0 z-10 flex gap-0.5 overflow-x-auto border-b border-ink-100 bg-[#f6f5f2] px-1 pt-1">
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={[
              "whitespace-nowrap rounded-t-lg px-3 py-2 text-xs font-semibold transition-colors",
              isActive ? "bg-white text-brand-700 border border-b-white border-ink-100" : "text-ink-500 hover:text-ink-700",
            ].join(" ")}
            style={isActive ? { marginBottom: "-1px" } : undefined}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
