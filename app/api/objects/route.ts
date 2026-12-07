import { NextRequest, NextResponse } from "next/server";
import { getNamespace, getOciClient } from "@/lib/oci";
import { authorizeRequest, handleAuthError } from "@/lib/apiAuth";
import { StoragePermission } from "@/types/permission";

export async function GET(req: NextRequest) {
  try {
    await authorizeRequest(req, StoragePermission.read);
    const { client, defaultBucket } = getOciClient();
    const bucketName =
      req.nextUrl.searchParams.get("bucket")?.trim() || defaultBucket;
    const prefix = req.nextUrl.searchParams.get("prefix")?.trim() || undefined;

    if (!bucketName) {
      return NextResponse.json(
        { error: "Bucket name is required" },
        { status: 400 }
      );
    }

    const namespaceName = await getNamespace(client);

    const response = await client.listObjects({
      namespaceName,
      bucketName,
      prefix,
      fields: "name,size,timeCreated,timeModified,md5,etag",
    });

    const objects = (response.listObjects.objects || []).map((obj) => ({
      name: obj.name,
      size: obj.size ?? 0,
      timeModified: obj.timeModified ?? obj.timeCreated ?? null,
      md5: obj.md5 ?? null,
    }));

    return NextResponse.json({
      bucket: bucketName,
      namespace: namespaceName,
      objects,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list objects";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await authorizeRequest(req, StoragePermission.create);
    const { client, defaultBucket } = getOciClient();
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      const bucketName = (body.bucket as string | undefined)?.trim() || defaultBucket;
      const rawFolder = (body.folderName as string | undefined)?.trim() || "";
      const cleanFolder = rawFolder.replace(/^\/+|\/+$/g, "");

      if (!bucketName) {
        return NextResponse.json(
          { error: "Bucket name is required" },
          { status: 400 }
        );
      }

      if (!cleanFolder) {
        return NextResponse.json(
          { error: "Folder name is required" },
          { status: 400 }
        );
      }

      const objectName = `${cleanFolder}/`;
      const namespaceName = await getNamespace(client);

      await client.putObject({
        namespaceName,
        bucketName,
        objectName,
        contentLength: 0,
        putObjectBody: Buffer.alloc(0),
        contentType: "application/x-directory",
      });

      return NextResponse.json({
        created: true,
        name: objectName,
      });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const bucketName =
      (formData.get("bucket") as string | null)?.trim() || defaultBucket;
    const customName = (formData.get("name") as string | null)?.trim();

    if (!bucketName) {
      return NextResponse.json(
        { error: "Bucket name is required" },
        { status: 400 }
      );
    }

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    const objectName = customName || file.name;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const namespaceName = await getNamespace(client);

    await client.putObject({
      namespaceName,
      bucketName,
      objectName,
      contentLength: buffer.byteLength,
      putObjectBody: buffer,
      contentType: file.type || "application/octet-stream",
    });

    return NextResponse.json({
      uploaded: true,
      name: objectName,
      size: buffer.byteLength,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to upload object";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await authorizeRequest(req, StoragePermission.delete);
    const { client, defaultBucket } = getOciClient();
    const bucketName =
      req.nextUrl.searchParams.get("bucket")?.trim() || defaultBucket;
    const objectName = req.nextUrl.searchParams.get("name")?.trim();

    if (!bucketName || !objectName) {
      return NextResponse.json(
        { error: "Both bucket and name are required" },
        { status: 400 }
      );
    }

    const namespaceName = await getNamespace(client);

    if (objectName.endsWith("/")) {
      const listed = await client.listObjects({
        namespaceName,
        bucketName,
        prefix: objectName,
      });
      const namesToDelete = new Set<string>(
        (listed.listObjects.objects || []).map((o) => o.name)
      );
      namesToDelete.add(objectName);

      for (const name of namesToDelete) {
        try {
          await client.deleteObject({
            namespaceName,
            bucketName,
            objectName: name,
          });
        } catch {
          // Ignore if folder marker does not exist as a separate 0-byte object
        }
      }

      return NextResponse.json({
        deleted: true,
        name: objectName,
        count: namesToDelete.size,
      });
    }

    await client.deleteObject({
      namespaceName,
      bucketName,
      objectName,
    });

    return NextResponse.json({ deleted: true, name: objectName });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete object";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { client, defaultBucket } = getOciClient();
    const body = await req.json();
    const bucketName = (body.bucket as string | undefined)?.trim() || defaultBucket;
    const sourceName = (body.sourceName as string | undefined)?.trim();
    const rawNewName = (body.newName as string | undefined)?.trim();

    if (!bucketName || !sourceName || !rawNewName) {
      return NextResponse.json(
        { error: "bucket, sourceName, and newName are required" },
        { status: 400 }
      );
    }

    const namespaceName = await getNamespace(client);

    if (sourceName.endsWith("/")) {
      const cleanNew = rawNewName.replace(/^\/+|\/+$/g, "");
      if (!cleanNew) {
        return NextResponse.json(
          { error: "Invalid folder name" },
          { status: 400 }
        );
      }
      const newPrefix = `${cleanNew}/`;

      const listed = await client.listObjects({
        namespaceName,
        bucketName,
        prefix: sourceName,
      });

      const items = listed.listObjects.objects || [];
      for (const item of items) {
        const suffix = item.name.slice(sourceName.length);
        await client.renameObject({
          namespaceName,
          bucketName,
          renameObjectDetails: {
            sourceName: item.name,
            newName: `${newPrefix}${suffix}`,
          },
        });
      }

      return NextResponse.json({
        renamed: true,
        sourceName,
        newName: newPrefix,
      });
    }

    await client.renameObject({
      namespaceName,
      bucketName,
      renameObjectDetails: {
        sourceName,
        newName: rawNewName,
      },
    });

    return NextResponse.json({
      renamed: true,
      sourceName,
      newName: rawNewName,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to rename object";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
