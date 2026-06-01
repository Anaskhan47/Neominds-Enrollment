import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Save, CheckCircle2, Shield, Database, Info, Eye, EyeOff } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminSidebar";
import { getAdminCreds, saveAdminCreds, getAdminSession } from "@/lib/admin-auth";
import { getSheetsConfig, saveSheetsConfig, getMockEnrollments, SHEET_COLUMNS, type SheetsConfig } from "@/lib/sheets";
import { cn } from "@/lib/utils";

function getColumnLetter(colIndex: number): string {
  let temp = colIndex;
  let letter = "";
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [{ title: "Settings — NeoMinds Admin" }] }),
  component: Settings,
});

function SaveBtn({
  onClick,
  saved,
  label = "Save",
}: {
  onClick: () => void;
  saved: boolean;
  label?: string;
}) {
  return (
    <button
      onClick={onClick}
      className="flex h-10 items-center gap-2 rounded-xl bg-gradient-primary px-5 text-sm font-semibold text-primary-foreground transition-all hover:shadow-glow active:scale-[0.98]"
    >
      {saved ? (
        <>
          <CheckCircle2 className="size-4" /> Saved!
        </>
      ) : (
        <>
          <Save className="size-4" /> {label}
        </>
      )}
    </button>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border/60 bg-card/40 p-6 glass-panel"
    >
      <div className="mb-5 flex items-center gap-2.5">
        <div className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary border border-primary/20">
          {icon}
        </div>
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          {title}
        </div>
      </div>
      {children}
    </motion.div>
  );
}

const InputCls =
  "h-11 w-full rounded-xl border border-border/70 bg-input/60 px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-primary/70 focus:shadow-glow transition-all";
const LabelCls =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground";

function Settings() {
  const session = getAdminSession();

  // Credentials state
  const [creds, setCreds] = useState(getAdminCreds());
  const [newPw, setNewPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [credsSaved, setCredsSaved] = useState(false);

  // Sheets config state
  const [sheetsConf, setSheetsConf] = useState<SheetsConfig>({
    spreadsheetId: "",
    apiKey: "",
    sheetName: "Sheet1",
    serviceAccountJson: "",
  });
  const [sheetsSaved, setSheetsSaved] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    const existing = getSheetsConfig();
    if (existing) setSheetsConf(existing);
  }, []);

  const [resetSaved, setResetSaved] = useState(false);
  const [loadingReset, setLoadingReset] = useState(false);

  async function handleResetMockData() {
    setLoadingReset(true);
    try {
      const mockData = getMockEnrollments();
      localStorage.setItem("nm_all_enrollments", JSON.stringify(mockData));

      // Also reset mock data in Firestore!
      try {
        const { getDocs, collection, doc, writeBatch } = await import("firebase/firestore");
        const { db } = await import("@/lib/firebase");
        if (db) {
          const enrollmentsCol = collection(db, "enrollments");
          const snapshot = await getDocs(enrollmentsCol);
          
          // Delete in batches
          const batch = writeBatch(db);
          snapshot.forEach((d) => {
            batch.delete(d.ref);
          });
          await batch.commit();

          // Write new mock data in batch
          const writeBatch2 = writeBatch(db);
          mockData.forEach((enr) => {
            writeBatch2.set(doc(db, "enrollments", enr.enrollmentId), enr);
          });
          await writeBatch2.commit();
        }
      } catch (fe) {
        console.error("Failed to reset mock data in Firestore:", fe);
      }

      setResetSaved(true);
      setTimeout(() => setResetSaved(false), 2000);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingReset(false);
    }
  }

  function saveCreds() {
    const updated = { username: creds.username, password: newPw || creds.password };
    saveAdminCreds(updated);
    setCreds(updated);
    setNewPw("");
    setCredsSaved(true);
    setTimeout(() => setCredsSaved(false), 2000);
  }

  function saveSheets() {
    saveSheetsConfig(sheetsConf);
    setSheetsSaved(true);
    setTimeout(() => setSheetsSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      <AdminTopBar title="Settings" />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Admin Profile */}
        <Section title="Admin Profile" icon={<Shield className="size-4" />}>
          <div className="space-y-4">
            <div>
              <label className={LabelCls}>Username</label>
              <input
                value={creds.username}
                onChange={(e) => setCreds((c) => ({ ...c, username: e.target.value }))}
                className={InputCls}
                placeholder="admin"
              />
            </div>
            <div>
              <label className={LabelCls}>New Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className={cn(InputCls, "pr-12")}
                  placeholder="Leave blank to keep current"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div className="text-xs text-muted-foreground">
                Logged in as{" "}
                <span className="font-mono font-medium text-foreground">{session?.username}</span>
              </div>
              <SaveBtn onClick={saveCreds} saved={credsSaved} label="Save Profile" />
            </div>
          </div>
        </Section>

        {/* System Info */}
        <Section title="System Information" icon={<Info className="size-4" />}>
          <div className="space-y-3">
            {[
              { label: "Application", value: "NeoMinds Enrollment Platform" },
              { label: "Version", value: "1.0.0" },
              { label: "Framework", value: "TanStack Start + React 19" },
              { label: "Backend", value: "Google Sheets API v4" },
              { label: "Hosting", value: "Cloudflare Workers" },
              {
                label: "Session Started",
                value: session?.loginAt ? new Date(session.loginAt).toLocaleString("en-IN") : "—",
              },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-lg border border-border/40 bg-secondary/20 px-4 py-2.5"
              >
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="font-mono text-xs text-foreground">{value}</span>
              </div>
            ))}

            {/* Reset mock data button */}
            <div className="mt-4 border-t border-border/40 pt-4">
              <button
                onClick={handleResetMockData}
                disabled={loadingReset}
                className="flex w-full h-11 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/10 text-sm font-semibold text-primary transition-all hover:bg-primary/20 hover:border-primary/40 active:scale-[0.98]"
              >
                {resetSaved ? (
                  <>
                    <CheckCircle2 className="size-4" /> Cache Reset!
                  </>
                ) : (
                  <>
                    <Database className="size-4" /> Reset Cache to Dummy Enrollments
                  </>
                )}
              </button>
            </div>
          </div>
        </Section>

        {/* Google Sheets Configuration */}
        <div className="lg:col-span-2">
          <Section title="Google Sheets Configuration" icon={<Database className="size-4" />}>
            <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-xs text-amber-400">
              <strong>How to set up:</strong> Open Google Sheets → Share with your service account
              email → Enable Google Sheets API in Google Cloud Console → Get your API Key and
              Spreadsheet ID.
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LabelCls}>Spreadsheet ID</label>
                <input
                  value={sheetsConf.spreadsheetId}
                  onChange={(e) => setSheetsConf((c) => ({ ...c, spreadsheetId: e.target.value }))}
                  className={InputCls}
                  placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Found in the sheet URL: /spreadsheets/d/<strong>ID</strong>/edit
                </p>
              </div>
              <div>
                <label className={LabelCls}>Sheet Name</label>
                <input
                  value={sheetsConf.sheetName}
                  onChange={(e) => setSheetsConf((c) => ({ ...c, sheetName: e.target.value }))}
                  className={InputCls}
                  placeholder="Sheet1"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LabelCls}>Google API Key</label>
                <div className="relative">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={sheetsConf.apiKey}
                    onChange={(e) => setSheetsConf((c) => ({ ...c, apiKey: e.target.value }))}
                    className={cn(InputCls, "pr-12")}
                    placeholder="AIzaSy…"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showApiKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Used for read-only access. Get from Google Cloud Console → APIs & Services →
                  Credentials.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                {sheetsConf.spreadsheetId ? (
                  <span className="text-[color:var(--success)]">✓ Sheet configured</span>
                ) : (
                  <span className="text-amber-400">
                    ⚠ Using mock data — configure sheet to use real data
                  </span>
                )}
              </div>
              <SaveBtn onClick={saveSheets} saved={sheetsSaved} label="Save Config" />
            </div>

            {/* Column reference */}
            <details className="mt-5">
              <summary className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors">
                Required Sheet Column Structure ▸
              </summary>
              <div className="mt-3 overflow-x-auto rounded-xl border border-border/60 bg-secondary/10">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="border-b border-border/40">
                      <th className="px-3 py-2 text-left font-semibold text-muted-foreground">
                        Col
                      </th>
                      <th className="px-3 py-2 text-left font-semibold text-muted-foreground">
                        Header
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {SHEET_COLUMNS.map((col, i) => (
                      <tr key={col} className="border-b border-border/30 last:border-0">
                        <td className="px-3 py-1.5 font-mono text-muted-foreground">
                          {getColumnLetter(i)}
                        </td>
                        <td className="px-3 py-1.5 text-foreground">{col}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </Section>
        </div>
      </div>
    </div>
  );
}
