import fs from "node:fs";
import path from "node:path";
import * as oci from "oci-sdk";

export interface OciClientContext {
  client: oci.objectstorage.ObjectStorageClient;
  tenancyId: string;
  defaultBucket: string;
}

let cachedContext: OciClientContext | null = null;
let cachedNamespace: string | null = null;

export function getOciClient(): OciClientContext {
  if (cachedContext) {
    return cachedContext;
  }

  const user = process.env.OCI_USER?.trim();
  const fingerprint = process.env.OCI_FINGERPRINT?.trim();
  const tenancy = process.env.OCI_TENANCY?.trim();
  const region = process.env.OCI_REGION?.trim();
  const keyFile = process.env.OCI_KEY_FILE?.trim();
  const privateKeyEnv = process.env.OCI_PRIVATE_KEY?.trim();
  const defaultBucket = process.env.OCI_BUCKET_NAME?.trim() || "";

  const missing: string[] = [];
  if (!user) missing.push("OCI_USER");
  if (!fingerprint) missing.push("OCI_FINGERPRINT");
  if (!tenancy) missing.push("OCI_TENANCY");
  if (!region) missing.push("OCI_REGION");
  if (!privateKeyEnv && !keyFile) missing.push("OCI_PRIVATE_KEY or OCI_KEY_FILE");

  if (missing.length > 0) {
    throw new Error(
      `Missing required OCI environment variable(s): ${missing.join(", ")}. Please configure them in .env.`
    );
  }

  let privateKey: string;
  const inlineKey =
    privateKeyEnv || (keyFile?.includes("-----BEGIN") ? keyFile : undefined);

  if (inlineKey) {
    privateKey = inlineKey.replace(/\\n/g, "\n");
  } else {
    const resolvedKeyPath = path.resolve(keyFile!);
    if (!fs.existsSync(resolvedKeyPath)) {
      throw new Error(
        `OCI private key file not found at "${resolvedKeyPath}". Set OCI_PRIVATE_KEY (recommended for production) or update OCI_KEY_FILE in .env.`
      );
    }
    privateKey = fs.readFileSync(resolvedKeyPath, "utf8");
  }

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

  cachedContext = {
    client,
    tenancyId: tenancy!,
    defaultBucket,
  };

  return cachedContext;
}

export async function getNamespace(
  client: oci.objectstorage.ObjectStorageClient
): Promise<string> {
  if (cachedNamespace) {
    return cachedNamespace;
  }
  const res = await client.getNamespace({});
  cachedNamespace = res.value;
  return cachedNamespace;
}
