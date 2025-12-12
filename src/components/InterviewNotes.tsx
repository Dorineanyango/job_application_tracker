import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  StickyNote,
  Plus,
  Trash2,
  Edit3,
  HelpCircle,
  MessageSquare,
  Search,
  Sparkles,
  FileText,
  Check,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import {
  getApplicationNotes,
  createNote,
  updateNote,
  deleteNote,
  getNoteTypeLabel,
  getNoteTypeColor,
} from "@/services/interviewNotesService";
import type { InterviewNote } from "@/types";

interface InterviewNotesProps {
  applicationId: string;
  companyName: string;
  jobTitle: string;
}

const NOTE_TYPES: {
  value: InterviewNote["type"];
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "question",
    label: "Question to Ask",
    icon: <HelpCircle className="h-4 w-4" />,
  },
  {
    value: "answer",
    label: "Answer Prep",
    icon: <MessageSquare className="h-4 w-4" />,
  },
  {
    value: "research",
    label: "Company Research",
    icon: <Search className="h-4 w-4" />,
  },
  {
    value: "talking_point",
    label: "Talking Point",
    icon: <Sparkles className="h-4 w-4" />,
  },
  {
    value: "general",
    label: "General Note",
    icon: <FileText className="h-4 w-4" />,
  },
];

export function InterviewNotes({
  applicationId,
  companyName,
  jobTitle,
}: InterviewNotesProps) {
  const [notes, setNotes] = useState<InterviewNote[]>([]);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteType, setNewNoteType] =
    useState<InterviewNote["type"]>("general");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [filterType, setFilterType] = useState<InterviewNote["type"] | "all">(
    "all"
  );

  useEffect(() => {
    loadNotes();
  }, [applicationId]);

  const loadNotes = () => {
    const appNotes = getApplicationNotes(applicationId);
    setNotes(appNotes);
  };

  const handleAddNote = () => {
    if (!newNoteContent.trim()) return;

    createNote(applicationId, newNoteType, newNoteContent.trim());
    setNewNoteContent("");
    setNewNoteType("general");
    setIsAddingNote(false);
    loadNotes();
  };

  const handleUpdateNote = (noteId: string) => {
    if (!editContent.trim()) return;

    updateNote(noteId, editContent.trim());
    setEditingNote(null);
    setEditContent("");
    loadNotes();
  };

  const handleDeleteNote = (noteId: string) => {
    deleteNote(noteId);
    loadNotes();
  };

  const startEditing = (note: InterviewNote) => {
    setEditingNote(note.id);
    setEditContent(note.content);
  };

  const cancelEditing = () => {
    setEditingNote(null);
    setEditContent("");
  };

  const filteredNotes =
    filterType === "all" ? notes : notes.filter((n) => n.type === filterType);

  const getTypeIcon = (type: InterviewNote["type"]) => {
    const found = NOTE_TYPES.find((t) => t.value === type);
    return found?.icon || <FileText className="h-4 w-4" />;
  };

  return (
    <Card className="border-none shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <StickyNote className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Interview Prep Notes</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {notes.length} note{notes.length !== 1 ? "s" : ""} for this
                application
              </p>
            </div>
          </div>
          <Dialog open={isAddingNote} onOpenChange={setIsAddingNote}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Add Note
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Interview Prep Note</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <p className="text-sm text-muted-foreground">
                  {companyName} - {jobTitle}
                </p>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Note Type</label>
                  <Select
                    value={newNoteType}
                    onValueChange={(v) =>
                      setNewNoteType(v as InterviewNote["type"])
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {NOTE_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            {type.icon}
                            {type.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Content</label>
                  <Textarea
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder={getPlaceholder(newNoteType)}
                    rows={4}
                  />
                </div>
                <Button
                  onClick={handleAddNote}
                  className="w-full"
                  disabled={!newNoteContent.trim()}
                >
                  Save Note
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filter */}
        {notes.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Filter:</span>
            <div className="flex flex-wrap gap-1">
              <Badge
                variant={filterType === "all" ? "default" : "outline"}
                className="cursor-pointer text-xs"
                onClick={() => setFilterType("all")}
              >
                All
              </Badge>
              {NOTE_TYPES.map((type) => (
                <Badge
                  key={type.value}
                  variant={filterType === type.value ? "default" : "outline"}
                  className="cursor-pointer text-xs"
                  onClick={() => setFilterType(type.value)}
                >
                  {type.label}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Notes List */}
        {filteredNotes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <StickyNote className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              {notes.length === 0
                ? "No notes yet. Add notes to prepare for your interview!"
                : "No notes match the selected filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                className="rounded-lg border border-border bg-muted/30 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge className={`${getNoteTypeColor(note.type)} text-xs`}>
                      <span className="flex items-center gap-1">
                        {getTypeIcon(note.type)}
                        {getNoteTypeLabel(note.type)}
                      </span>
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    {editingNote !== note.id && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => startEditing(note)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Note</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this note? This
                                action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteNote(note.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </>
                    )}
                  </div>
                </div>

                {editingNote === note.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={3}
                      autoFocus
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={cancelEditing}>
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleUpdateNote(note.id)}
                        disabled={!editContent.trim()}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                )}

                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(note.updatedAt), {
                    addSuffix: true,
                  })}
                  {note.updatedAt !== note.createdAt && " (edited)"}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getPlaceholder(type: InterviewNote["type"]): string {
  const placeholders: Record<InterviewNote["type"], string> = {
    question:
      'What questions do you want to ask the interviewer? e.g., "What does success look like in this role?"',
    answer:
      'Prepare answers to common questions. e.g., "Tell me about yourself..." or "Why do you want this job?"',
    research:
      "Note down company info, recent news, culture, values, competitors...",
    talking_point:
      "Key achievements or experiences you want to highlight during the interview.",
    general: "Any other notes for interview preparation...",
  };
  return placeholders[type];
}
