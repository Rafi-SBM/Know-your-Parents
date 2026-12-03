import { tr } from "@/lib/i18n";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Download, LockKeyhole, Upload, X } from "lucide-react";
import type { FamilyArchive } from "@/lib/archive-types";
import { db, downloadFile } from "@/lib/local-store";
import {
  encryptBackup,
  decryptBackup,
  backupReminderDue,
  backupVersion,
  type BackupReceipt,
} from "@/lib/encrypted-backup";
import {
  createPortableBackup,
  parsePortableBackup,
  restorePortableBackup,
  type PortableBackup,
} from "@/lib/portable-backup";
import { usePreference } from "@/lib/device-preferences";
import Link, { useRouter } from "@/lib/navigation";
function receiptKey(archiveId: string) {
  return `backup:${archiveId}`;
}
function backupDate(receipt: BackupReceipt | null) {
  return receipt && Number.isFinite(Date.parse(receipt.downloadedAt))
    ? new Date(receipt.downloadedAt).toLocaleString()
    : tr("Not downloaded yet");
}
export function BackupPanel({ archive }: { archive: FamilyArchive }) {
  const router = useRouter();
  const [receipt, setReceipt] = usePreference<BackupReceipt | null>(
    receiptKey(archive.archiveId),
    null,
  );
  const [reminders, setReminders] = usePreference("backup-reminders", true);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [restorePassword, setRestorePassword] = useState("");
  const [file, setFile] = useState<File>();
  const [incoming, setIncoming] = useState<PortableBackup>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function download(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const content = await createPortableBackup();
      const portable = JSON.parse(content);
      const version = backupVersion(
        portable.archive.updatedAt,
        portable.drafts,
      );
      const encrypted = await encryptBackup(content, password);
      downloadFile(
        encrypted,
        `family-backup-${new Date().toISOString().slice(0, 10)}.kypbackup`,
        "application/octet-stream",
      );
      setReceipt({
        downloadedAt: new Date().toISOString(),
        archiveVersion: version,
      });
      setPassword("");
      setConfirmation("");
      setMessage(
        "Encrypted backup download started. Keep the file and its password somewhere safe.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the backup.");
    } finally {
      setBusy(false);
    }
  }
  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;
    setError("");
    setMessage("");
    setBusy(true);
    setIncoming(undefined);
    try {
      if (file.size > 145 * 1024 * 1024)
        throw new Error("Choose an encrypted backup smaller than 145 MB.");
      setIncoming(
        parsePortableBackup(
          await decryptBackup(await file.text(), restorePassword),
        ),
      );
      setRestorePassword("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not unlock this backup.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel encrypted-backup-panel">
      <div className="backup-heading">
        <LockKeyhole size={25} />
        <div>
          <span className="eyebrow">{tr("Password-protected backups")}</span>
          <h2>{tr("Keep a private copy")}</h2>
        </div>
      </div>
      <p className="muted">
        {tr(
          "Download an encrypted file with your people, stories, photographs, recordings, and saved interview drafts. Your password and backup stay on this device.",
        )}
      </p>
      <p className="backup-date">
        <strong>{tr("Last backup download")}</strong>
        <span>{backupDate(receipt)}</span>
      </p>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={Boolean(reminders)}
          onChange={(event) => setReminders(event.target.checked)}
        />
        {tr("Remind me weekly when my archive has changed")}
      </label>
      <form className="editor-form" onSubmit={download}>
        <label className="field">
          {tr("Backup password")}
          <input
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={1024}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <label className="field">
          {tr("Confirm backup password")}
          <input
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={1024}
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </label>
        <p className="tiny-muted">
          {tr(
            "Use at least 12 characters. We cannot recover a forgotten password. The password protects the downloaded file; your browser archive stays accessible on this device.",
          )}
        </p>
        <button className="button primary" disabled={busy}>
          <Download size={17} />
          {busy ? tr("Preparing…") : tr("Download encrypted backup")}
        </button>
      </form>
      <details className="encrypted-restore">
        <summary>{tr("Restore a password-protected backup")}</summary>
        <form className="editor-form" onSubmit={unlock}>
          <label className="field">
            {tr("Encrypted backup file")}
            <input
              type="file"
              accept=".kypbackup,application/octet-stream"
              disabled={busy}
              onChange={(event) => {
                setFile(event.target.files?.[0]);
                setIncoming(undefined);
                setRestorePassword("");
                setError("");
              }}
            />
          </label>
          <label className="field">
            {tr("Backup password")}
            <input
              type="password"
              autoComplete="off"
              maxLength={1024}
              required
              disabled={busy}
              value={restorePassword}
              onChange={(event) => setRestorePassword(event.target.value)}
            />
          </label>
          <button className="button secondary" disabled={busy || !file}>
            <Upload size={17} />
            {tr("Unlock and review")}
          </button>
        </form>
        {incoming && (
          <div className="import-preview">
            <strong>{incoming.archive.owner.displayName}</strong>
            <p>
              {incoming.archive.people.length} {tr("people ·")}{" "}
              {incoming.archive.stories.length} {tr("memories ·")}{" "}
              {incoming.archive.media.length} {tr("attachments ·")}{" "}
              {incoming.drafts.length} {tr("interview drafts")}
            </p>
            <p className="tiny-muted">
              {tr(
                "Replacing the archive keeps its current version in Earlier versions. Existing interview drafts are retained; imported drafts are added without overwriting newer work.",
              )}
            </p>
            <div className="form-actions">
              <button
                className="button primary"
                disabled={busy}
                onClick={async () => {
                  if (
                    !confirm(
                      tr(
                        "Replace your archive with this decrypted backup? A copy of the current archive will be kept in Earlier versions.",
                      ),
                    )
                  )
                    return;
                  setBusy(true);
                  setError("");
                  try {
                    await restorePortableBackup(incoming);
                    setIncoming(undefined);
                    setFile(undefined);
                    router.refresh();
                    setMessage("Encrypted backup restored on this device.");
                  } catch (e) {
                    setError(
                      e instanceof Error
                        ? e.message
                        : "Could not restore this backup.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {tr("Restore this backup")}
              </button>
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => setIncoming(undefined)}
              >
                {tr("Cancel")}
              </button>
            </div>
          </div>
        )}
      </details>
      {message && (
        <p role="status" className="status-message">
          {tr(message)}
        </p>
      )}
      {error && (
        <p role="alert" className="status-message error">
          {tr(error)}
        </p>
      )}
    </section>
  );
}
function ArchiveBackupReminder({ archive }: { archive: FamilyArchive }) {
  const [receipt] = usePreference<BackupReceipt | null>(
    receiptKey(archive.archiveId),
    null,
  );
  const [enabled] = usePreference("backup-reminders", true);
  const [snoozedUntil, snooze] = usePreference(
    `backup-snooze:${archive.archiveId}`,
    0,
  );
  const drafts = useLiveQuery(() => db.interviews.toArray(), []);
  if (
    !enabled ||
    !(archive.people.length || archive.stories.length || drafts?.length) ||
    !backupReminderDue(
      receipt,
      backupVersion(archive.updatedAt, drafts || []),
      Number(snoozedUntil) || 0,
    )
  )
    return null;
  return (
    <aside className="backup-reminder" aria-label={tr("Backup reminder")}>
      <LockKeyhole size={21} />
      <div>
        <strong>{tr("Keep a copy of your family’s stories")}</strong>
        <p>
          {tr("Last backup download:")} {backupDate(receipt)}
        </p>
      </div>
      <Link href="/settings" className="text-button">
        {tr("Back up now")}
      </Link>
      <button
        className="icon-button"
        aria-label={tr("Remind me in a week")}
        onClick={() => snooze(Date.now() + 7 * 86400000)}
      >
        <X size={18} />
      </button>
    </aside>
  );
}
export function BackupReminder() {
  const row = useLiveQuery(() => db.archives.get("primary"), []);
  return row ? <ArchiveBackupReminder archive={row.archive} /> : null;
}
export function LastBackupDate() {
  const row = useLiveQuery(() => db.archives.get("primary"), []);
  return row ? (
    <BackupDateForArchive archiveId={row.archive.archiveId} />
  ) : null;
}
function BackupDateForArchive({ archiveId }: { archiveId: string }) {
  const [receipt] = usePreference<BackupReceipt | null>(
    receiptKey(archiveId),
    null,
  );
  return (
    <span className="sidebar-backup-date">
      {tr("Last backup download")}
      <br />
      <strong>{backupDate(receipt)}</strong>
    </span>
  );
}
