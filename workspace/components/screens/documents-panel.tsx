"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Upload,
  FileText,
  MoreVertical,
  Pencil,
  Trash2,
  Download,
  Building2,
  Target,
  Calendar,
  Users,
  AlertCircle,
  Save,
  Briefcase,
} from "lucide-react";
import { toast } from "sonner";
import type { EngagementContext } from "@/lib/parsers/engagement-context";

interface UploadedFile {
  name: string;
  size: string;
  uploadedAt: string;
}

interface DocumentsPanelProps {
  onPendingChange?: () => void;
}

function FileIcon({ filename }: { filename: string }) {
  const ext = filename.split(".").pop()?.toLowerCase();
  return (
    <div
      className={cn(
        "w-10 h-10 rounded-lg flex items-center justify-center",
        ext === "pdf" ? "bg-red-100" : "bg-blue-100"
      )}
    >
      <FileText
        className={cn(
          "w-5 h-5",
          ext === "pdf" ? "text-red-600" : "text-blue-600"
        )}
      />
    </div>
  );
}

function ContextRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | undefined;
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        {value ? (
          <p className="text-sm text-foreground font-medium whitespace-pre-wrap">{value}</p>
        ) : (
          <p className="text-sm italic text-muted-foreground">Not yet captured</p>
        )}
      </div>
    </div>
  );
}

export function DocumentsPanel({ onPendingChange }: DocumentsPanelProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [engagement, setEngagement] = useState<EngagementContext | null>(null);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [loadingCtx, setLoadingCtx] = useState(true);
  const [pasteContent, setPasteContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshFiles = useCallback(async () => {
    const res = await fetch("/api/files");
    if (res.ok) {
      const data = await res.json();
      setFiles(data);
    }
  }, []);

  useEffect(() => {
    fetch("/api/files")
      .then((r) => r.ok ? r.json() : [])
      .then((data) => { setFiles(data); setLoadingFiles(false); })
      .catch(() => setLoadingFiles(false));

    fetch("/api/engagement")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => { setEngagement(data); setLoadingCtx(false); })
      .catch(() => setLoadingCtx(false));
  }, []);

  // FIX #34 — File upload handler (Browse + Drag-and-Drop)
  async function uploadFile(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/files", { method: "POST", body: formData });
    if (res.ok) {
      toast.success(`Uploaded ${file.name}`);
      onPendingChange?.();
      await refreshFiles();
    } else {
      toast.error(`Failed to upload ${file.name}`);
    }
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
    e.target.value = "";
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  }

  // FIX #35 — File actions
  async function handleDownload(filename: string) {
    const res = await fetch(`/api/files/${encodeURIComponent(filename)}`);
    if (!res.ok) { toast.error("Download failed"); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function handleRename(filename: string) {
    const newName = window.prompt("New filename:", filename);
    if (!newName || !newName.trim() || newName.trim() === filename) return;
    const res = await fetch(`/api/files/${encodeURIComponent(filename)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newName: newName.trim() }),
    });
    if (res.ok) {
      toast.success(`Renamed to ${newName.trim()}`);
      await refreshFiles();
    } else {
      toast.error("Rename failed");
    }
  }

  async function handleDelete(filename: string) {
    const res = await fetch(`/api/files/${encodeURIComponent(filename)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFiles((prev) => prev.filter((f) => f.name !== filename));
      toast.success(`Deleted ${filename}`);
    } else {
      toast.error("Delete failed");
    }
    setDeleteTarget(null);
  }

  async function handleSavePaste() {
    const trimmed = pasteContent.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      if (res.ok) {
        setPasteContent("");
        toast.success("Saved as markdown file");
        onPendingChange?.();
        await refreshFiles();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-full">
      {/* Left Panel — Document Manager (60% width) */}
      <div className="w-[60%] border-r border-border flex flex-col">
        <div className="p-4 border-b border-border bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Deal Documents</h2>
              <p className="text-sm text-muted-foreground">
                {loadingFiles ? "Loading\u2026" : `${files.length} file${files.length !== 1 ? "s" : ""}`}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {/* Hidden file input for Browse Files */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            className="hidden"
            onChange={handleFileInputChange}
          />

          {/* Drop Zone — FIX #34 */}
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-8 mb-6 transition-colors cursor-pointer",
              dragOver
                ? "border-[#2563EB] bg-[#2563EB]/10"
                : "border-border bg-muted/30 hover:border-[#2563EB] hover:bg-[#2563EB]/5"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-[#2563EB]/10 flex items-center justify-center mb-4">
                <Upload className="w-6 h-6 text-[#2563EB]" />
              </div>
              <p className="text-sm font-medium text-foreground mb-1">
                Drop RFP, RFI, SOW, or email files here
              </p>
              <p className="text-xs text-muted-foreground">
                Supports PDF, DOCX, TXT, MD
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                Browse Files
              </Button>
            </div>
          </div>

          {/* Paste Zone */}
          <div className="mb-6">
            <p className="text-sm font-medium text-foreground mb-2">
              Paste Email or Q&amp;A Content
            </p>
            <div className="relative">
              <Textarea
                placeholder="Paste email thread or Q&A responses here\u2026"
                className="min-h-[120px] resize-none"
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
              />
              <Button
                type="button"
                size="sm"
                className="absolute bottom-3 right-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                disabled={!pasteContent.trim() || saving}
                onClick={handleSavePaste}
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? "Saving\u2026" : "Save as .md"}
              </Button>
            </div>
          </div>

          {/* File List */}
          {!loadingFiles && files.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No files in _psa-inputs/
            </p>
          )}
          <div className="space-y-2">
            {files.map((file) => (
              <div
                key={file.name}
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-[#2563EB]/30 hover:bg-muted/30 transition-colors group"
              >
                <FileIcon filename={file.name} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {file.size} &bull; {file.uploadedAt}
                  </p>
                </div>
                {/* FIX #35 — Wired dropdown actions */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleDownload(file.name)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleRename(file.name)}>
                      <Pencil className="w-4 h-4 mr-2" />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() => setDeleteTarget(file.name)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Engagement Context (40% width) */}
      <div className="w-[40%] flex flex-col">
        <div className="p-4 border-b border-border bg-white">
          <h2 className="text-lg font-semibold text-foreground">Engagement Context</h2>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {loadingCtx && (
            <p className="text-sm text-muted-foreground">Loading\u2026</p>
          )}
          {!loadingCtx && !engagement && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="w-4 h-4" />
              Could not load engagement-context.md
            </div>
          )}
          {engagement && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Key Engagement Metadata
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 divide-y divide-border">
                {/* FIX #37/#38 — Show "Not yet captured" for empty fields */}
                <ContextRow icon={Building2} label="Client" value={engagement.client} />
                <ContextRow icon={Target} label="Opportunity" value={engagement.opportunity} />
                <ContextRow icon={Building2} label="Industry" value={engagement.industry} />
                <ContextRow icon={Calendar} label="Date" value={engagement.date} />
                <ContextRow icon={Users} label="SA" value={engagement.sa} />
                <ContextRow icon={AlertCircle} label="Business Pain" value={engagement.businessPain} />
                <ContextRow icon={AlertCircle} label="Constraints" value={engagement.constraints} />
                <ContextRow icon={Target} label="Commercial Terms" value={engagement.commercialTerms} />
                <ContextRow
                  icon={Briefcase}
                  label="Use Cases"
                  value={engagement.useCases || undefined}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete file?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{deleteTarget}</strong>. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
