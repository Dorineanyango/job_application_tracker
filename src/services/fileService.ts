import { supabase } from "@/lib/supabase";
import type { File, FileType, FileTag } from "@/types";

/**
 * File Service
 * Handles file uploads, downloads, and management with Supabase Storage
 */

const BUCKET_NAME = "application-files";

/**
 * Upload a file to Supabase Storage
 */
export async function uploadFile(
  file: globalThis.File,
  fileType: FileType,
  fileTag?: FileTag,
  applicationId?: string
): Promise<File> {
  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  // Generate unique file name
  const fileExt = file.name.split(".").pop();
  const fileName = `${user.id}/${Date.now()}_${Math.random()
    .toString(36)
    .substring(7)}.${fileExt}`;

  // Upload file to storage
  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file);

  if (uploadError) {
    console.error("Error uploading file:", uploadError);
    throw uploadError;
  }

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);

  // Save file metadata to database
  const { data: fileData, error: dbError } = await supabase
    .from("files")
    .insert([
      {
        user_id: user.id,
        application_id: applicationId,
        file_name: file.name,
        file_url: publicUrl,
        file_type: fileType,
        file_tag: fileTag,
      },
    ])
    .select()
    .single();

  if (dbError) {
    console.error("Error saving file metadata:", dbError);
    throw dbError;
  }

  return fileData;
}

/**
 * Get all files for current user
 */
export async function getFiles(): Promise<File[]> {
  const { data, error } = await supabase
    .from("files")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching files:", error);
    throw error;
  }

  return data || [];
}

/**
 * Get files by application ID
 */
export async function getFilesByApplication(
  applicationId: string
): Promise<File[]> {
  const { data, error } = await supabase
    .from("files")
    .select("*")
    .eq("application_id", applicationId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching application files:", error);
    throw error;
  }

  return data || [];
}

/**
 * Get files by type
 */
export async function getFilesByType(fileType: FileType): Promise<File[]> {
  const { data, error } = await supabase
    .from("files")
    .select("*")
    .eq("file_type", fileType)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching files by type:", error);
    throw error;
  }

  return data || [];
}

/**
 * Get files by tag
 */
export async function getFilesByTag(tag: FileTag): Promise<File[]> {
  const { data, error } = await supabase
    .from("files")
    .select("*")
    .eq("file_tag", tag)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching files by tag:", error);
    throw error;
  }

  return data || [];
}

/**
 * Update file metadata
 */
export async function updateFile(
  id: string,
  updates: Partial<{
    file_name: string;
    file_type: FileType;
    file_tag: FileTag;
    application_id: string;
  }>
): Promise<File> {
  const { data, error } = await supabase
    .from("files")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating file:", error);
    throw error;
  }

  return data;
}

/**
 * Delete a file (both from storage and database)
 */
export async function deleteFile(id: string): Promise<void> {
  // First, get the file metadata
  const { data: file, error: fetchError } = await supabase
    .from("files")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !file) {
    console.error("Error fetching file for deletion:", fetchError);
    throw fetchError;
  }

  // Extract the file path from the URL
  const urlParts = file.file_url.split(`/${BUCKET_NAME}/`);
  const filePath = urlParts[1];

  // Delete from storage
  if (filePath) {
    const { error: storageError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (storageError) {
      console.error("Error deleting file from storage:", storageError);
    }
  }

  // Delete from database
  const { error: dbError } = await supabase.from("files").delete().eq("id", id);

  if (dbError) {
    console.error("Error deleting file from database:", dbError);
    throw dbError;
  }
}

/**
 * Link a file to an application
 */
export async function linkFileToApplication(
  fileId: string,
  applicationId: string
): Promise<File> {
  return updateFile(fileId, { application_id: applicationId });
}

/**
 * Unlink a file from an application
 */
export async function unlinkFileFromApplication(fileId: string): Promise<File> {
  const { data, error } = await supabase
    .from("files")
    .update({ application_id: null })
    .eq("id", fileId)
    .select()
    .single();

  if (error) {
    console.error("Error unlinking file:", error);
    throw error;
  }

  return data;
}
