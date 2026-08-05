import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Archive,
  Download,
  FileJson,
  FileText,
  Import,
  Shield,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  ScanText,
  Moon,
  Sun,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import {
  CONSENT_VERSION,
  applyRetention,
  captureCurrentVisibleFiverrConversation,
  conversationToJson,
  conversationToMarkdown,
  deleteAllLocalData,
  deleteArchiveOnly,
  deleteConversation,
  detectLegacyData,
  discardLegacyData,
  downloadTextFile,
  loadConsent,
  loadPrivacySettings,
  migrateLegacyIntoArchive,
  parseImportFile,
  parseTextImport,
  saveConsent,
  savePrivacySettings,
  upsertConversation,
  type ArchiveConversation,
  type LocalArchive,
  type PrivacySettings,
  type RedactionOptions,
  type RetentionPolicy,
} from '@/archive'
import { cn } from '@/lib/utils'

type Tab = 'import' | 'archive' | 'export' | 'privacy'

const RETENTION_OPTIONS: { value: RetentionPolicy; label: string }[] = [
  { value: 'never', label: 'Never' },
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
]

function ConsentGate({ onAccepted }: { onAccepted: () => void }) {
  const [checked, setChecked] = useState(false)
  const [busy, setBusy] = useState(false)

  const accept = async () => {
    if (!checked) return
    setBusy(true)
    await saveConsent({ version: CONSENT_VERSION, acceptedAt: new Date().toISOString() })
    setBusy(false)
    onAccepted()
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6 flex items-center justify-center">
      <Card className="max-w-lg w-full border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Shield className="h-5 w-5 text-primary" />
            Before you continue
          </CardTitle>
          <CardDescription>
            Fiverr Conversation Extractor is a local organization and backup tool.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            When you explicitly import or process data, the extension may handle personal
            communications and account information <strong className="text-foreground">you provide</strong>.
          </p>
          <p>
            Your data stays on this device and is not sent to our servers. Nothing is processed
            until you choose an import or export action.
          </p>
          <p>
            This extension does not call Fiverr APIs, crawl your inbox, synchronize in the
            background, or send messages. Its optional page capture reads only currently visible
            conversation text after you explicitly approve it.
          </p>
          <label className="flex items-start gap-3 rounded-lg border p-3 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            <span className="text-foreground">
              I understand and want to continue. I will only import data I am allowed to process.
            </span>
          </label>
          <Button className="w-full" disabled={!checked || busy} onClick={() => void accept()}>
            Continue
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function LegacyBanner({
  onImport,
  onDiscard,
  onLater,
}: {
  onImport: () => void
  onDiscard: () => void
  onLater: () => void
}) {
  return (
    <Card className="border-amber-500/40 bg-amber-500/5">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-sm text-foreground">Legacy locally stored data was found</p>
            <p className="text-xs text-muted-foreground mt-1">
              Older versions may have saved inbox-related data on this device. You can import it into
              the new local archive, delete it, or decide later. Nothing will be re-fetched from Fiverr.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={onImport}>Import into archive</Button>
          <Button size="sm" variant="destructive" onClick={onDiscard}>Delete legacy data</Button>
          <Button size="sm" variant="outline" onClick={onLater}>Decide later</Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function LocalWorkspace({ mode }: { mode: 'sidepanel' | 'dashboard' }) {
  const [ready, setReady] = useState(false)
  const [consented, setConsented] = useState(false)
  const [tab, setTab] = useState<Tab>('import')
  const [archive, setArchive] = useState<LocalArchive | null>(null)
  const [settings, setSettings] = useState<PrivacySettings | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [paste, setPaste] = useState('')
  const [contactHint, setContactHint] = useState('')
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [legacy, setLegacy] = useState<{ show: boolean; contacts: number; convs: number }>({
    show: false,
    contacts: 0,
    convs: 0,
  })
  const [confirmProcess, setConfirmProcess] = useState(false)
  const [pendingImport, setPendingImport] = useState<null | (() => Promise<void>)>(null)
  const [processDisclosure, setProcessDisclosure] = useState(
    'The extension will process content you explicitly provide locally on this device.'
  )
  const [redaction, setRedaction] = useState<RedactionOptions>({
    emails: false,
    phones: false,
    urls: false,
    amounts: false,
  })
  const [confirmWipe, setConfirmWipe] = useState(false)

  const refresh = useCallback(async () => {
    const [s, c, leg] = await Promise.all([
      loadPrivacySettings(),
      loadConsent(),
      detectLegacyData(),
    ])
    const retained = await applyRetention(s)
    setArchive(retained)
    setSettings(s)
    setConsented(!!c && c.version >= CONSENT_VERSION)
    setLegacy({ show: leg.hasLegacy, contacts: leg.contactCount, convs: leg.conversationCount })
    document.documentElement.classList.toggle('dark', s.darkMode)
    setReady(true)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const selected = useMemo(
    () => archive?.conversations.find((c) => c.id === selectedId) ?? archive?.conversations[0] ?? null,
    [archive, selectedId]
  )

  const showStatus = (type: 'ok' | 'err', text: string) => {
    setStatus({ type, text })
    setTimeout(() => setStatus(null), 4000)
  }

  const runImport = (fn: () => Promise<void>, disclosure?: string) => {
    setPendingImport(() => fn)
    setProcessDisclosure(
      disclosure ??
        'The extension will process content you explicitly provide locally on this device.'
    )
    setConfirmProcess(true)
  }

  const confirmImport = async () => {
    if (!pendingImport) return
    setConfirmProcess(false)
    try {
      await pendingImport()
      showStatus('ok', 'Imported locally')
      await refresh()
      setTab('archive')
    } catch (error) {
      showStatus('err', error instanceof Error ? error.message : 'Import failed')
    } finally {
      setPendingImport(null)
    }
  }

  const handlePasteImport = () => {
    runImport(async () => {
      const conv = parseTextImport(paste, contactHint || undefined)
      await upsertConversation(conv)
      setPaste('')
      setSelectedId(conv.id)
    })
  }

  const handleVisibleFiverrCapture = () => {
    runImport(
      async () => {
        const conversation = await captureCurrentVisibleFiverrConversation()
        await upsertConversation(conversation)
        setSelectedId(conversation.id)
      },
      'The extension will read only message rows currently rendered and visible in the active Fiverr inbox conversation. It will not fetch APIs, scroll, paginate, navigate, monitor, or send anything.'
    )
  }

  const handleFile = (file: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result ?? '')
      runImport(async () => {
        const conv = parseImportFile(file.name, text, contactHint || undefined)
        await upsertConversation(conv)
        setSelectedId(conv.id)
      })
    }
    reader.onerror = () => showStatus('err', 'Could not read file')
    reader.readAsText(file)
  }

  const handleExport = async (format: 'md' | 'json') => {
    if (!selected) {
      showStatus('err', 'Select a conversation first')
      return
    }
    const ok = window.confirm(
      'This export may contain private client communications and project information. Store and share it securely.'
    )
    if (!ok) return
    if (format === 'md') {
      await downloadTextFile(
        conversationToMarkdown(selected, redaction),
        `${selected.contactUsername}.md`,
        'text/markdown'
      )
    } else {
      await downloadTextFile(
        conversationToJson(selected, redaction),
        `${selected.contactUsername}.json`,
        'application/json'
      )
    }
    showStatus('ok', 'Export started')
  }

  if (!ready || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm">
        Loading…
      </div>
    )
  }

  if (!consented) {
    return <ConsentGate onAccepted={() => void refresh()} />
  }

  const tabs: { id: Tab; label: string; icon: typeof Import }[] = [
    { id: 'import', label: 'Import', icon: Import },
    { id: 'archive', label: 'Archive', icon: Archive },
    { id: 'export', label: 'Export', icon: Download },
    { id: 'privacy', label: 'Privacy', icon: Shield },
  ]

  return (
    <div className={cn('min-h-screen bg-background text-foreground flex flex-col', mode === 'dashboard' && 'min-h-screen')}>
      <header className="border-b px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-semibold text-sm tracking-tight">Fiverr Conversation Extractor</h1>
          <p className="text-[11px] text-muted-foreground">Local archive · no Fiverr sync</p>
        </div>
        <div className="flex items-center gap-1">
          {mode === 'sidepanel' && typeof chrome !== 'undefined' && chrome.runtime?.getURL && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                window.open(chrome.runtime.getURL('dashboard.html'), '_blank')
              }}
            >
              Full view
            </Button>
          )}
          <Button
            size="icon"
            variant="ghost"
            aria-label="Toggle theme"
            onClick={() => {
              const next = { ...settings, darkMode: !settings.darkMode }
              void savePrivacySettings(next).then(refresh)
            }}
          >
            {settings.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      <nav className="flex border-b overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'flex-1 min-w-[4.5rem] flex flex-col items-center gap-1 py-2 text-[11px]',
              tab === t.id ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground'
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </nav>

      <main className="flex-1 p-4 space-y-4 max-w-3xl mx-auto w-full">
        {status && (
          <div
            className={cn(
              'text-xs rounded-md px-3 py-2 border flex items-center gap-2',
              status.type === 'ok' ? 'border-primary/30 text-primary' : 'border-destructive/40 text-destructive'
            )}
          >
            {status.type === 'ok' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
            {status.text}
          </div>
        )}

        {legacy.show && (
          <LegacyBanner
            onImport={() => {
              void migrateLegacyIntoArchive().then((r) => {
                showStatus('ok', `Imported ${r.imported} conversation(s)`)
                void refresh()
              })
            }}
            onDiscard={() => {
              void discardLegacyData().then(() => {
                showStatus('ok', 'Legacy data deleted')
                void refresh()
              })
            }}
            onLater={() => setLegacy((l) => ({ ...l, show: false }))}
          />
        )}

        {tab === 'import' && (
          <div className="space-y-4">
            <Card className="border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <ScanText className="h-4 w-4 text-primary" />
                  Import visible Fiverr conversation
                </CardTitle>
                <CardDescription>
                  Open one Fiverr inbox conversation, keep its messages visible, then click below.
                  Only currently rendered text is copied locally.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-md border bg-muted/30 p-3 text-xs text-muted-foreground">
                  No Fiverr API calls, cookies, pagination, scrolling, background monitoring, or
                  automated actions. Hidden or unloaded messages are not collected.
                </div>
                <Button onClick={handleVisibleFiverrCapture}>
                  <ScanText className="h-4 w-4 mr-2" />
                  Capture visible conversation
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Import conversation</CardTitle>
                <CardDescription>
                  Paste text or choose a JSON / Markdown / text file you already have. No Fiverr request is made.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor="contact">Contact label (optional)</Label>
                  <Input
                    id="contact"
                    value={contactHint}
                    onChange={(e) => setContactHint(e.target.value)}
                    placeholder="client_username"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="paste">Paste conversation</Label>
                  <Textarea
                    id="paste"
                    className="mt-1 min-h-40 font-mono text-xs"
                    placeholder={'**client** · 14:32\nHello\n\n**you** · 14:35\nHi — will update today.'}
                    value={paste}
                    onChange={(e) => setPaste(e.target.value)}
                  />
                </div>
                <Button disabled={!paste.trim()} onClick={handlePasteImport}>
                  <FileText className="h-4 w-4 mr-2" /> Import pasted text
                </Button>
                <div className="border-t pt-3">
                  <Label htmlFor="file">Or import a file</Label>
                  <Input
                    id="file"
                    type="file"
                    accept=".json,.md,.txt,text/plain,application/json"
                    className="mt-1"
                    onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === 'archive' && (
          <div className={cn('grid gap-4', mode === 'dashboard' && 'md:grid-cols-2')}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Local archive</CardTitle>
                <CardDescription>{archive?.conversations.length ?? 0} conversation(s) on this device</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <ul className="space-y-2">
                    {(archive?.conversations ?? []).map((c: ArchiveConversation) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          className={cn(
                            'w-full text-left rounded-md border px-3 py-2 text-sm',
                            selected?.id === c.id && 'border-primary bg-primary/5'
                          )}
                          onClick={() => setSelectedId(c.id)}
                        >
                          <div className="font-medium truncate">{c.contactUsername}</div>
                          <div className="text-[11px] text-muted-foreground flex gap-2 mt-0.5">
                            <span>{c.messages.length} msgs</span>
                            <Badge variant="outline" className="text-[10px] h-5">{c.source}</Badge>
                          </div>
                        </button>
                      </li>
                    ))}
                    {!archive?.conversations.length && (
                      <p className="text-xs text-muted-foreground">No conversations yet. Import something to begin.</p>
                    )}
                  </ul>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle className="text-base">{selected?.contactUsername ?? 'Preview'}</CardTitle>
                  <CardDescription>Displayed as plain text only</CardDescription>
                </div>
                {selected && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      if (!window.confirm('Delete this conversation from local storage?')) return
                      void deleteConversation(selected.id).then(refresh)
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {selected?.messages.map((m) => (
                      <div key={m.id} className="rounded-md border p-2">
                        <div className="text-[11px] font-semibold text-primary">
                          {m.sender}
                          {m.timestamp ? ` · ${m.timestamp}` : ''}
                        </div>
                        <p className="text-xs mt-1 whitespace-pre-wrap break-words">{m.text}</p>
                        {m.attachments?.map((a) => (
                          <div key={a.id} className="text-[10px] text-muted-foreground mt-1">
                            Attachment metadata: {a.name}
                            {a.sizeLabel ? ` (${a.sizeLabel})` : ''}
                          </div>
                        ))}
                      </div>
                    ))}
                    {!selected && <p className="text-xs text-muted-foreground">Select a conversation.</p>}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === 'export' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Export</CardTitle>
              <CardDescription>
                Exports are created from your local archive only. Optional redaction runs on-device.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm">
                Selected: <strong>{selected?.contactUsername ?? 'none'}</strong>
              </p>
              <div className="grid gap-2">
                {([
                  ['emails', 'Redact email addresses'],
                  ['phones', 'Redact phone numbers'],
                  ['urls', 'Redact URLs'],
                  ['amounts', 'Redact financial amounts'],
                ] as const).map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between text-sm border rounded-md px-3 py-2">
                    <span>{label}</span>
                    <Switch
                      checked={redaction[key]}
                      onCheckedChange={(v) => setRedaction((r) => ({ ...r, [key]: v }))}
                    />
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => void handleExport('md')} disabled={!selected}>
                  <FileText className="h-4 w-4 mr-2" /> Markdown
                </Button>
                <Button variant="outline" onClick={() => void handleExport('json')} disabled={!selected}>
                  <FileJson className="h-4 w-4 mr-2" /> JSON
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {tab === 'privacy' && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Privacy &amp; Data</CardTitle>
                <CardDescription>
                  All extension data is stored locally in Chrome unless you explicitly export it.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <Label>Auto-delete imports after</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {RETENTION_OPTIONS.map((o) => (
                      <Button
                        key={o.value}
                        size="sm"
                        variant={settings.retention === o.value ? 'default' : 'outline'}
                        onClick={() => {
                          const next = { ...settings, retention: o.value }
                          void savePrivacySettings(next).then(refresh)
                        }}
                      >
                        {o.label}
                      </Button>
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    Default is Never. Retention only deletes local archive entries older than the chosen window.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (!window.confirm('Delete all imported conversations from local storage?')) return
                      void deleteArchiveOnly().then(refresh)
                    }}
                  >
                    Delete imported conversations
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setConfirmWipe(true)}
                  >
                    Delete all local extension data
                  </Button>
                </div>
                {confirmWipe && (
                  <div className="rounded-md border border-destructive/40 p-3 space-y-2">
                    <p className="text-xs">
                      This removes the local archive, consent record, privacy settings, and any leftover legacy keys.
                      This cannot be undone.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          void deleteAllLocalData().then(() => {
                            setConfirmWipe(false)
                            void refresh()
                          })
                        }}
                      >
                        Confirm delete all
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setConfirmWipe(false)}>Cancel</Button>
                    </div>
                  </div>
                )}
                <p className="text-[11px] text-muted-foreground">
                  Independent tool. Not affiliated with or endorsed by Fiverr International Ltd.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {confirmProcess && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-base">Process personal communications?</CardTitle>
              <CardDescription>
                {processDisclosure} Nothing is uploaded to our servers.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setConfirmProcess(false)
                  setPendingImport(null)
                }}
              >
                Cancel
              </Button>
              <Button onClick={() => void confirmImport()}>Continue</Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
