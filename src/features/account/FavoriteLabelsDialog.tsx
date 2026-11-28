import { useState } from "react";
import { tr } from "../../shared/i18n";
import { Button } from "../../shared/ui/ios/controls";
import { Modal } from "../../shared/ui/ui";
import { FAVORITE_LABEL_LENGTH, type FavoriteLabelFilter } from "../../shared/model/favoriteLabels";

export type FavoriteLabelsMode = "filter" | "assign" | "rename";

export function favoriteLabelName(names: readonly string[], slot: number): string {
  return names[slot] || tr("分类 {0}", slot + 1);
}

export default function FavoriteLabelsDialog({ mode, names, filter, onClose, onFilter, onAssign, onManage, onRename }: {
  mode: FavoriteLabelsMode;
  names: readonly string[];
  filter: FavoriteLabelFilter;
  onClose: () => void;
  onFilter: (filter: FavoriteLabelFilter) => void;
  onAssign: (slot: number | null) => void;
  onManage: () => void;
  onRename: (names: string[]) => void;
}) {
  const [draftNames, setDraftNames] = useState(() => [...names]);
  const title = mode === "filter" ? tr("我的标签") : mode === "assign" ? tr("设置标签") : tr("管理标签");

  return <Modal open onClose={onClose} label={title}>
    <div className="p-5">
      <h2 className="text-[18px] font-bold">{title}</h2>
      {mode === "rename" ? (
        <form className="mt-4 grid gap-2" onSubmit={event => {
          event.preventDefault();
          onRename(draftNames.map(name => name.trim()));
        }}>
          {draftNames.map((name, slot) => (
            <label key={slot} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 text-[13px] text-mut">
              {tr("分类 {0}", slot + 1)}
              <input className="rounded-lg bg-bg px-3 py-2 text-on border border-edge" maxLength={FAVORITE_LABEL_LENGTH}
                value={name} placeholder={tr("分类 {0}", slot + 1)}
                onChange={event => {
                  const value = event.currentTarget.value;
                  setDraftNames(previous => previous.map((entry, index) => index === slot ? value : entry));
                }} />
            </label>
          ))}
          <Button type="submit" variant="primary" className="mt-2">{tr("保存")}</Button>
        </form>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {mode === "filter" && <Button variant="secondary" aria-pressed={filter === "all"} onClick={() => onFilter("all")}>{tr("不限")}</Button>}
            {names.map((_, slot) => (
              <Button key={slot} variant={mode === "filter" && filter === slot ? "primary" : "secondary"}
                aria-pressed={mode === "filter" ? filter === slot : undefined}
                onClick={() => mode === "filter" ? onFilter(slot) : onAssign(slot)}>
                <span className="min-w-0 truncate">{favoriteLabelName(names, slot)}</span>
              </Button>
            ))}
            {mode === "filter"
              ? <Button variant="secondary" aria-pressed={filter === "untagged"} onClick={() => onFilter("untagged")}>{tr("未标记")}</Button>
              : <Button variant="secondary" onClick={() => onAssign(null)}>{tr("清除标签")}</Button>}
          </div>
          <Button className="mt-3 w-full text-primary" onClick={onManage}>{tr("管理标签")}</Button>
        </>
      )}
    </div>
  </Modal>;
}
