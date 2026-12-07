import fs from "node:fs";
import path from "node:path";
import * as oci from "oci-sdk";

export interface OciClientContext {
  client: oci.objectstorage.ObjectStorageClient;
  tenancyId: string;
  defaultBucket: string;
}

export function getOciClient(): OciClientContext {
  const user = process.env.OCI_USER?.trim();
  const fingerprint = process.env.OCI_FINGERPRINT?.trim();
  const tenancy = process.env.OCI_TENANCY?.trim();
  const region = process.env.OCI_REGION?.trim();
  const keyFile = process.env.OCI_KEY_FILE?.trim();
  const defaultBucket = process.env.OCI_BUCKET_NAME?.trim() || "";

  const missing: string[] = [];
  if (!user) missing.push("OCI_USER");
  if (!fingerprint) missing.push("OCI_FINGERPRINT");
  if (!tenancy) missing.push("OCI_TENANCY");
  if (!region) missing.push("OCI_REGION");
  if (!keyFile) missing.push("OCI_KEY_FILE");

  if (missing.length > 0) {
    throw new Error(
      `Missing required OCI environment variable(s): ${missing.join(", ")}. Please configure them in .env.`
    );
  }

  const resolvedKeyPath = path.resolve(keyFile!);
  if (!fs.existsSync(resolvedKeyPath)) {
    throw new Error(
      `OCI private key file not found at "${resolvedKeyPath}". Update OCI_KEY_FILE in .env.`
    );
  }

  const privateKey = fs.readFileSync(resolvedKeyPath, "utf8");

  const provider = new oci.common.SimpleAuthenticationDetailsProvider(
    tenancy!,
    user!,
    fingerprint!,
    privateKey,
    null,
    oci.common.Region.fromRegionId(region!)
  );

  const client = new oci.objectstorage.ObjectStorageClient({
    authenticationDetailsProvider: provider,
  });

  return {
    client,
    tenancyId: tenancy!,
    defaultBucket,
  };
}

export async function getNamespace(
  client: oci.objectstorage.ObjectStorageClient
): Promise<string> {
  const res = await client.getNamespace({});
  return res.value;
}
