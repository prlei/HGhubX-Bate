import { useState } from "react";
import { tr } from "../../shared/i18n";
import { Button, Input } from "../../shared/ui/ios/controls";
import { Modal } from "../../shared/ui/ui";

type Props = {
  tags?: string;
  label?: string;
  title: string;
  episode?: number;
  alternatives?: number[];
  hasNewEpisodes: boolean;
  editable: boolean;
  onSave: (episode: number | undefined) => boolean;
};

export default function FavoriteEpisodeRow({ tags, label, title, episode, alternatives, hasNewEpisodes, editable, onSave }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const valid = draft === "" || (draft !== null && /^[1-9][0-9]{0,2}$/.test(draft));
  const action = tr("记集数");
  return <>
    <div className="flex min-w-0 items-center gap-1 text-[13px]">
      {tags && <span className="min-w-0 truncate text-mut">{tags}</span>}
      <button type="button" className={`min-h-8 shrink-0 px-1 font-semibold tabular-nums ${episode === undefined ? "text-danger" : "text-[color:var(--p-cyan)]"}`}
        aria-label={tr("为《{0}》记集数", title)} disabled={!editable}
        onClick={() => setDraft(episode?.toString() ?? "")}>{episode ?? action}</button>
      {hasNewEpisodes && <span className="shrink-0 text-[10px] font-bold text-danger">New</span>}
      {label && <span className="ml-auto min-w-0 truncate text-danger">{label}</span>}
    </div>
    {draft !== null && editable && <Modal open label={action} onClose={() => setDraft(null)}>
      <form className="grid gap-3 p-5" onSubmit={event => {
        event.preventDefault();
        if (valid && onSave(draft === "" ? undefined : Number(draft))) setDraft(null);
      }}>
        <h2 className="text-[18px] font-bold">{action}</h2>
        <label className="grid gap-2 text-[14px]">
          <span>{tr("《{0}》看到第几集？", title)}</span>
          <Input type="text" inputMode="numeric" autoFocus autoComplete="off" value={draft}
            placeholder={tr("1–999，留空可清除")} aria-label={action} aria-invalid={!valid}
            onFocus={event => event.currentTarget.select()} onChange={event => setDraft(event.currentTarget.value)} />
        </label>
        {alternatives && alternatives.length > 0 && <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-mut">{tr("其他线路的旧记录")}</span>
          {alternatives.map(value => <Button key={value} variant="secondary" onClick={() => setDraft(String(value))}>{value}</Button>)}
        </div>}
        {!valid && <span role="alert" className="text-[13px] text-danger">{tr("请输入 1–999 的整数")}</span>}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => setDraft(null)}>{tr("取消")}</Button>
          <Button type="submit" variant="primary" disabled={!valid}>{tr("保存")}</Button>
        </div>
      </form>
    </Modal>}
  </>;
}
