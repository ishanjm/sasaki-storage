import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface BucketItem {
  name: string;
  timeCreated?: string;
}

export interface StorageObject {
  name: string;
  size: number;
  timeModified: string | null;
  md5: string | null;
}

export type ViewMode = "list" | "thumb";

export interface StorageState {
  buckets: BucketItem[];
  selectedBucket: string;
  namespace: string;
  objects: StorageObject[];
  selectedObject: StorageObject | null;
  search: string;
  prefix: string;
  currentPath: string;
  newFolderName: string;
  viewMode: ViewMode;
  loadingBuckets: boolean;
  loadingObjects: boolean;
  uploading: boolean;
  creatingFolder: boolean;
  deleting: boolean;
  renaming: boolean;
  error: string | null;
  statusMessage: string | null;
}

const initialState: StorageState = {
  buckets: [],
  selectedBucket: "",
  namespace: "",
  objects: [],
  selectedObject: null,
  search: "",
  prefix: "",
  currentPath: "",
  newFolderName: "",
  viewMode: "list",
  loadingBuckets: false,
  loadingObjects: false,
  uploading: false,
  creatingFolder: false,
  deleting: false,
  renaming: false,
  error: null,
  statusMessage: null,
};

export const fetchBuckets = createAsyncThunk(
  "storage/fetchBuckets",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch("/api/buckets");
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data.error || "Failed to load buckets");
      }
      return {
        namespace: (data.namespace as string) || "",
        defaultBucket: (data.defaultBucket as string) || "",
        buckets: (data.buckets as BucketItem[]) || [],
      };
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to load buckets"
      );
    }
  }
);

export const fetchObjects = createAsyncThunk(
  "storage/fetchObjects",
  async (bucket: string, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ bucket });
      const res = await fetch(`/api/objects?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data.error || "Failed to load objects");
      }
      return (data.objects as StorageObject[]) || [];
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to load objects"
      );
    }
  }
);

export const uploadFiles = createAsyncThunk(
  "storage/uploadFiles",
  async (
    {
      bucket,
      prefix,
      files,
    }: { bucket: string; prefix: string; files: File[] },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const cleanPrefix = prefix.trim().replace(/^\/+|\/+$/g, "");
      for (const file of files) {
        const objectName = cleanPrefix ? `${cleanPrefix}/${file.name}` : file.name;
        const formData = new FormData();
        formData.append("file", file);
        formData.append("bucket", bucket);
        formData.append("name", objectName);

        const res = await fetch("/api/objects", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          return rejectWithValue(data.error || `Failed to upload ${file.name}`);
        }
      }
      await dispatch(fetchObjects(bucket));
      return `Uploaded ${files.length} file${files.length > 1 ? "s" : ""} to ${bucket}.`;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Upload failed");
    }
  }
);

export const createFolder = createAsyncThunk(
  "storage/createFolder",
  async (
    { bucket, folderName }: { bucket: string; folderName: string },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const res = await fetch("/api/objects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bucket, folderName }),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data.error || "Failed to create folder");
      }
      await dispatch(fetchObjects(bucket));
      return `Created folder "${data.name}".`;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to create folder"
      );
    }
  }
);

export const deleteObject = createAsyncThunk(
  "storage/deleteObject",
  async (
    { bucket, objectName }: { bucket: string; objectName: string },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const params = new URLSearchParams({ bucket, name: objectName });
      const res = await fetch(`/api/objects?${params.toString()}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data.error || "Failed to delete object");
      }
      await dispatch(fetchObjects(bucket));
      return `Deleted "${objectName}".`;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Delete failed");
    }
  }
);

export const renameObject = createAsyncThunk(
  "storage/renameObject",
  async (
    {
      bucket,
      sourceName,
      newName,
    }: { bucket: string; sourceName: string; newName: string },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const res = await fetch("/api/objects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bucket, sourceName, newName }),
      });
      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data.error || "Failed to rename");
      }
      await dispatch(fetchObjects(bucket));
      return `Renamed "${sourceName}" to "${data.newName}".`;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Rename failed");
    }
  }
);

const storageSlice = createSlice({
  name: "storage",
  initialState,
  reducers: {
    setSelectedBucket(state, action: PayloadAction<string>) {
      state.selectedBucket = action.payload;
      state.currentPath = "";
      state.selectedObject = null;
    },
    setSelectedObject(state, action: PayloadAction<StorageObject | null>) {
      state.selectedObject = action.payload;
    },
    setCurrentPath(state, action: PayloadAction<string>) {
      state.currentPath = action.payload;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setPrefix(state, action: PayloadAction<string>) {
      state.prefix = action.payload;
    },
    setNewFolderName(state, action: PayloadAction<string>) {
      state.newFolderName = action.payload;
    },
    setViewMode(state, action: PayloadAction<ViewMode>) {
      state.viewMode = action.payload;
    },
    clearMessages(state) {
      state.error = null;
      state.statusMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBuckets.pending, (state) => {
        state.loadingBuckets = true;
        state.error = null;
      })
      .addCase(fetchBuckets.fulfilled, (state, action) => {
        state.loadingBuckets = false;
        state.namespace = action.payload.namespace;
        state.buckets = action.payload.buckets;
        if (!state.selectedBucket) {
          state.selectedBucket =
            action.payload.defaultBucket ||
            action.payload.buckets[0]?.name ||
            "";
        }
      })
      .addCase(fetchBuckets.rejected, (state, action) => {
        state.loadingBuckets = false;
        state.error = (action.payload as string) || "Failed to load buckets";
      })
      .addCase(fetchObjects.pending, (state) => {
        state.loadingObjects = true;
        state.error = null;
      })
      .addCase(fetchObjects.fulfilled, (state, action) => {
        state.loadingObjects = false;
        state.objects = action.payload;
      })
      .addCase(fetchObjects.rejected, (state, action) => {
        state.loadingObjects = false;
        state.error = (action.payload as string) || "Failed to load objects";
      })
      .addCase(uploadFiles.pending, (state) => {
        state.uploading = true;
        state.error = null;
        state.statusMessage = null;
      })
      .addCase(uploadFiles.fulfilled, (state, action) => {
        state.uploading = false;
        state.statusMessage = action.payload;
      })
      .addCase(uploadFiles.rejected, (state, action) => {
        state.uploading = false;
        state.error = (action.payload as string) || "Upload failed";
      })
      .addCase(createFolder.pending, (state) => {
        state.creatingFolder = true;
        state.error = null;
        state.statusMessage = null;
      })
      .addCase(createFolder.fulfilled, (state, action) => {
        state.creatingFolder = false;
        state.newFolderName = "";
        state.statusMessage = action.payload;
      })
      .addCase(createFolder.rejected, (state, action) => {
        state.creatingFolder = false;
        state.error = (action.payload as string) || "Failed to create folder";
      })
      .addCase(deleteObject.pending, (state) => {
        state.deleting = true;
        state.error = null;
        state.statusMessage = null;
      })
      .addCase(deleteObject.fulfilled, (state, action) => {
        state.deleting = false;
        state.statusMessage = action.payload;
        state.selectedObject = null;
      })
      .addCase(deleteObject.rejected, (state, action) => {
        state.deleting = false;
        state.error = (action.payload as string) || "Delete failed";
      })
      .addCase(renameObject.pending, (state) => {
        state.renaming = true;
        state.error = null;
        state.statusMessage = null;
      })
      .addCase(renameObject.fulfilled, (state, action) => {
        state.renaming = false;
        state.statusMessage = action.payload;
      })
      .addCase(renameObject.rejected, (state, action) => {
        state.renaming = false;
        state.error = (action.payload as string) || "Rename failed";
      });
  },
});

export const {
  setSelectedBucket,
  setSelectedObject,
  setCurrentPath,
  setSearch,
  setPrefix,
  setNewFolderName,
  setViewMode,
  clearMessages,
} = storageSlice.actions;

export default storageSlice.reducer;
