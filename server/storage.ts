import { type CsvFile, type InsertCsvFile } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getCsvFile(id: string): Promise<CsvFile | undefined>;
  createCsvFile(csvFile: InsertCsvFile): Promise<CsvFile>;
  getAllCsvFiles(): Promise<CsvFile[]>;
  deleteCsvFile(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private csvFiles: Map<string, CsvFile>;

  constructor() {
    this.csvFiles = new Map();
  }

  async getCsvFile(id: string): Promise<CsvFile | undefined> {
    return this.csvFiles.get(id);
  }

  async createCsvFile(insertCsvFile: InsertCsvFile): Promise<CsvFile> {
    const id = randomUUID();
    const csvFile: CsvFile = { 
      ...insertCsvFile, 
      id,
      uploadedAt: new Date()
    };
    this.csvFiles.set(id, csvFile);
    return csvFile;
  }

  async getAllCsvFiles(): Promise<CsvFile[]> {
    return Array.from(this.csvFiles.values());
  }

  async deleteCsvFile(id: string): Promise<void> {
    this.csvFiles.delete(id);
  }
}

export const storage = new MemStorage();
