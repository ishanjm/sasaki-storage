import { NextResponse } from "next/server";
import { getNamespace, getOciClient } from "@/lib/oci";

export async function GET() {
  try {
    const { client, tenancyId, defaultBucket } = getOciClient();
    const namespaceName = await getNamespace(client);

    const response = await client.listBuckets({
      namespaceName,
      compartmentId: tenancyId,
    });

    const buckets = (response.items || []).map((b) => ({
      name: b.name,
      timeCreated: b.timeCreated,
    }));

    return NextResponse.json({
      namespace: namespaceName,
      defaultBucket,
      buckets,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list buckets";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
