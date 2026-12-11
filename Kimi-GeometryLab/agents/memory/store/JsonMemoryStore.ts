import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { MemoryRecord } from "../schema/MemoryRecord.ts";

export class JsonMemoryStore {
  private readonly directory: string;

  constructor(directory: string) {
    this.directory = directory;
  }

  private filePath(id: string): string {
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
      throw new Error(`Invalid memory id: ${id}`);
    }

    return join(this.directory, `${id}.json`);
  }

  async save(record: MemoryRecord): Promise<void> {
    await mkdir(this.directory, { recursive: true });

    const path = this.filePath(record.id);

    await writeFile(
      path,
      JSON.stringify(record, null, 2) + "\n",
      { encoding: "utf8", flag: "wx" }
    );
  }

  async get(id: string): Promise<MemoryRecord | null> {
    try {
      const content = await readFile(this.filePath(id), "utf8");
      return JSON.parse(content) as MemoryRecord;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return null;
      }

      throw error;
    }
  }

  async list(): Promise<MemoryRecord[]> {
    await mkdir(this.directory, { recursive: true });

    const files = await readdir(this.directory);
    const records: MemoryRecord[] = [];

    for (const file of files) {
      if (!file.endsWith(".json")) continue;

      const content = await readFile(join(this.directory, file), "utf8");
      records.push(JSON.parse(content) as MemoryRecord);
    }

    return records.sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  async search(query: string): Promise<MemoryRecord[]> {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const records = await this.list();

    if (terms.length === 0) return records;

    return records.filter(record => {
      const searchable = [
        record.id,
        record.project,
        record.component,
        record.title,
        record.summary,
        record.details ?? "",
        ...record.tags,
        record.source?.file ?? "",
        record.source?.symbol ?? ""
      ].join(" ").toLowerCase();

      return terms.every(term => searchable.includes(term));
    });
  }
}
