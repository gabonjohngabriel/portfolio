import type { R2BucketLike, R2ObjectResult, R2PutResult } from "@/lib/blog/r2-store";

interface StoredEntry {
  bytes: Uint8Array;
  etag: string;
  httpMetadata?: {
    contentType?: string;
    cacheControl?: string;
  };
}

export class MemoryR2Bucket implements R2BucketLike {
  private readonly store = new Map<string, StoredEntry>();
  private versionCounter = 0;
  public onBeforePut?: (key: string, store: MemoryR2Bucket) => Promise<void> | void;

  private nextEtag(): string {
    this.versionCounter += 1;
    return `etag-${this.versionCounter}`;
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  keys(): string[] {
    return Array.from(this.store.keys());
  }

  async get(
    key: string,
    options?: {
      onlyIf?: {
        etagMatches?: string;
        etagDoesNotMatch?: string;
      };
    },
  ): Promise<R2ObjectResult | null> {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (options?.onlyIf?.etagMatches && options.onlyIf.etagMatches !== entry.etag) {
      return null;
    }
    if (
      options?.onlyIf?.etagDoesNotMatch &&
      (options.onlyIf.etagDoesNotMatch === "*" ||
        options.onlyIf.etagDoesNotMatch === entry.etag)
    ) {
      return null;
    }

    const bytes = entry.bytes;
    return {
      key,
      etag: entry.etag,
      httpEtag: `"${entry.etag}"`,
      size: bytes.byteLength,
      httpMetadata: entry.httpMetadata,
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(bytes);
          controller.close();
        },
      }),
      async text() {
        return new TextDecoder().decode(bytes);
      },
      async json<T = unknown>() {
        return JSON.parse(new TextDecoder().decode(bytes)) as T;
      },
    };
  }

  async put(
    key: string,
    value: string | ArrayBuffer | ArrayBufferView | ReadableStream<Uint8Array> | Blob,
    options?: {
      httpMetadata?: {
        contentType?: string;
        cacheControl?: string;
      };
      onlyIf?: {
        etagMatches?: string;
        etagDoesNotMatch?: string;
      };
    },
  ): Promise<R2PutResult | null> {
    if (this.onBeforePut) {
      await this.onBeforePut(key, this);
    }

    const existing = this.store.get(key);
    if (options?.onlyIf?.etagMatches !== undefined) {
      if (!existing || existing.etag !== options.onlyIf.etagMatches) {
        return null;
      }
    }
    if (options?.onlyIf?.etagDoesNotMatch !== undefined) {
      if (
        existing &&
        (options.onlyIf.etagDoesNotMatch === "*" ||
          existing.etag === options.onlyIf.etagDoesNotMatch)
      ) {
        return null;
      }
    }

    const bytes = await toUint8Array(value);
    const etag = this.nextEtag();
    this.store.set(key, {
      bytes,
      etag,
      httpMetadata: options?.httpMetadata,
    });

    return { key, etag };
  }

  async delete(keys: string | string[]): Promise<void> {
    const list = Array.isArray(keys) ? keys : [keys];
    for (const key of list) {
      this.store.delete(key);
    }
  }

  async list(options?: { prefix?: string; cursor?: string; limit?: number }): Promise<{
    objects: Array<{ key: string }>;
    truncated: boolean;
    cursor?: string;
  }> {
    const prefix = options?.prefix ?? "";
    const matched = Array.from(this.store.keys())
      .filter((k) => k.startsWith(prefix))
      .sort()
      .map((key) => ({ key }));
    return {
      objects: matched,
      truncated: false,
    };
  }
}

async function toUint8Array(
  value: string | ArrayBuffer | ArrayBufferView | ReadableStream<Uint8Array> | Blob,
): Promise<Uint8Array> {
  if (typeof value === "string") {
    return new TextEncoder().encode(value);
  }
  if (value instanceof ArrayBuffer) {
    return new Uint8Array(value);
  }
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  if (value instanceof Blob) {
    return new Uint8Array(await value.arrayBuffer());
  }
  const reader = value.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value: chunk } = await reader.read();
    if (done) break;
    chunks.push(chunk);
    total += chunk.byteLength;
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}
