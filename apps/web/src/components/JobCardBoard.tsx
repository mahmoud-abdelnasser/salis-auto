import { useRef, useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { useBoardUiStore } from "../store/uiStore";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useJobCards } from "../hooks/useJobCards";
import { StageFilterChips } from "./StageFilterChips";
import { SearchInput } from "./SearchInput";
import { JobCardList, JobCardListSkeleton } from "./JobCardList";
import { DetailPanel, DetailPanelEmpty } from "./DetailPanel";
import { Drawer } from "./Drawer";

export function JobCardBoard() {
  const { t } = useTranslation();
  const searchText = useBoardUiStore((s) => s.searchText);
  const setSearchText = useBoardUiStore((s) => s.setSearchText);
  const stageFilter = useBoardUiStore((s) => s.stageFilter);
  const setStageFilter = useBoardUiStore((s) => s.setStageFilter);
  const selectedCardId = useBoardUiStore((s) => s.selectedCardId);
  const selectCard = useBoardUiStore((s) => s.selectCard);

  const [searchDraft, setSearchDraft] = useState(searchText);
  const debouncedSearch = useDebouncedValue(searchDraft, 250);

  const query = useJobCards(debouncedSearch, stageFilter);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  // Side panel only at the 1440px desktop breakpoint (Tailwind `xl`, 1280px+);
  // 768px tablet and narrower always get the drawer, per the PRD's layout spec.
  const isNarrow = useMediaQuery("(max-width: 1279px)");

  function handleSearchChange(value: string) {
    setSearchDraft(value);
    setSearchText(value);
  }

  function handleSelect(id: string, trigger?: HTMLElement) {
    if (trigger) lastTriggerRef.current = trigger;
    selectCard(id);
  }

  function handleClearFilters() {
    setStageFilter("ALL");
    handleSearchChange("");
  }

  const filtered = query.data?.filtered ?? [];

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="border-b border-slate-200 bg-white">
        <StageFilterChips value={stageFilter} counts={query.data?.counts} onChange={setStageFilter} />
        <SearchInput value={searchDraft} onChange={handleSearchChange} />
      </div>

      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-auto bg-white">
          {query.isLoading && <JobCardListSkeleton />}

          {query.isError && (
            <div className="p-6" role="alert">
              <p className="mb-2 text-sm text-red-700">{t("list.error.title")}</p>
              <button
                type="button"
                onClick={() => query.refetch()}
                className="rounded bg-brand px-3 py-1.5 text-sm text-white focus-visible:outline-2 focus-visible:outline-accent"
              >
                {t("list.error.retry")}
              </button>
            </div>
          )}

          {query.isSuccess && filtered.length === 0 && (
            <div className="p-6 text-center">
              <p className="mb-2 font-medium">{t("list.empty.title")}</p>
              <p className="mb-3 text-sm text-slate-500">
                {debouncedSearch ? t("list.empty.withSearch") : t("list.empty.withoutSearch")}
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded border border-brand px-3 py-1.5 text-sm text-brand focus-visible:outline-2 focus-visible:outline-accent"
              >
                {t("list.empty.clearFilters")}
              </button>
            </div>
          )}

          {query.isSuccess && filtered.length > 0 && (
            <JobCardList
              cards={filtered}
              selectedId={selectedCardId}
              onSelect={(id) => handleSelect(id, document.activeElement as HTMLElement)}
            />
          )}
        </main>

        <aside className="hidden w-[420px] shrink-0 overflow-auto border-s border-slate-200 bg-white xl:block">
          {!isNarrow && (selectedCardId ? <DetailPanel cardId={selectedCardId} /> : <DetailPanelEmpty />)}
        </aside>
      </div>

      <Drawer
        open={isNarrow && Boolean(selectedCardId)}
        onClose={() => selectCard(null)}
        triggerRef={lastTriggerRef as RefObject<HTMLElement>}
      >
        {selectedCardId && <DetailPanel cardId={selectedCardId} />}
      </Drawer>
    </div>
  );
}
