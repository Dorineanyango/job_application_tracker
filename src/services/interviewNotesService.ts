import type { InterviewNote } from "@/types";

const NOTES_STORAGE_KEY = "interview_notes";

/**
 * Get all notes from localStorage
 */
function getAllNotes(): InterviewNote[] {
  const stored = localStorage.getItem(NOTES_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

/**
 * Save all notes to localStorage
 */
function saveAllNotes(notes: InterviewNote[]): void {
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

/**
 * Get notes for a specific application
 */
export function getApplicationNotes(applicationId: string): InterviewNote[] {
  const notes = getAllNotes();
  return notes
    .filter((note) => note.applicationId === applicationId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

/**
 * Create a new note
 */
export function createNote(
  applicationId: string,
  type: InterviewNote["type"],
  content: string
): InterviewNote {
  const notes = getAllNotes();
  const now = new Date().toISOString();

  const newNote: InterviewNote = {
    id: `note_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    applicationId,
    type,
    content,
    createdAt: now,
    updatedAt: now,
  };

  notes.push(newNote);
  saveAllNotes(notes);

  return newNote;
}

/**
 * Update an existing note
 */
export function updateNote(
  noteId: string,
  content: string
): InterviewNote | null {
  const notes = getAllNotes();
  const index = notes.findIndex((n) => n.id === noteId);

  if (index === -1) return null;

  notes[index] = {
    ...notes[index],
    content,
    updatedAt: new Date().toISOString(),
  };

  saveAllNotes(notes);
  return notes[index];
}

/**
 * Update note type
 */
export function updateNoteType(
  noteId: string,
  type: InterviewNote["type"]
): InterviewNote | null {
  const notes = getAllNotes();
  const index = notes.findIndex((n) => n.id === noteId);

  if (index === -1) return null;

  notes[index] = {
    ...notes[index],
    type,
    updatedAt: new Date().toISOString(),
  };

  saveAllNotes(notes);
  return notes[index];
}

/**
 * Delete a note
 */
export function deleteNote(noteId: string): boolean {
  const notes = getAllNotes();
  const filtered = notes.filter((n) => n.id !== noteId);

  if (filtered.length === notes.length) return false;

  saveAllNotes(filtered);
  return true;
}

/**
 * Delete all notes for an application
 */
export function deleteApplicationNotes(applicationId: string): void {
  const notes = getAllNotes();
  const filtered = notes.filter((n) => n.applicationId !== applicationId);
  saveAllNotes(filtered);
}

/**
 * Get note count for an application
 */
export function getNoteCount(applicationId: string): number {
  return getApplicationNotes(applicationId).length;
}

/**
 * Get all applications with notes
 */
export function getApplicationsWithNotes(): string[] {
  const notes = getAllNotes();
  return [...new Set(notes.map((n) => n.applicationId))];
}

/**
 * Get note type label
 */
export function getNoteTypeLabel(type: InterviewNote["type"]): string {
  const labels: Record<InterviewNote["type"], string> = {
    question: "Question to Ask",
    answer: "Answer Prep",
    research: "Company Research",
    talking_point: "Talking Point",
    general: "General Note",
  };
  return labels[type];
}

/**
 * Get note type color
 */
export function getNoteTypeColor(type: InterviewNote["type"]): string {
  const colors: Record<InterviewNote["type"], string> = {
    question: "bg-amber-500/20 text-amber-700 dark:text-amber-400",
    answer: "bg-primary/20 text-primary",
    research: "bg-cyan-500/20 text-cyan-700 dark:text-cyan-400",
    talking_point: "bg-green-500/20 text-green-700 dark:text-green-400",
    general: "bg-muted text-muted-foreground",
  };
  return colors[type];
}
