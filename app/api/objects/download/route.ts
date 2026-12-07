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
    const objectName = req.nextUrl.searchParams.get("name")?.trim();

    if (!bucketName || !objectName) {
      return NextResponse.json(
        { error: "Both bucket and name are required" },
        { status: 400 }
      );
    }

    const namespaceName = await getNamespace(client);
    const response = await client.getObject({
      namespaceName,
      bucketName,
      objectName,
    });

    const filename = objectName.split("/").pop() || objectName;
    const headers = new Headers();
    headers.set(
      "Content-Type",
      response.contentType || "application/octet-stream"
    );
    headers.set(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(filename)}"`
    );
    if (typeof response.contentLength === "number") {
      headers.set("Content-Length", String(response.contentLength));
    }

    return new NextResponse(response.value as BodyInit, {
      status: 200,
      headers,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to download object";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
