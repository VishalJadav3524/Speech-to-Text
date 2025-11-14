import { type Transcription, type InsertTranscription, transcriptions } from "@shared/schema";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { desc, eq, or, ilike } from "drizzle-orm";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export interface IStorage {
  getTranscriptions(searchQuery?: string): Promise<Transcription[]>;
  getTranscription(id: string): Promise<Transcription | undefined>;
  createTranscription(transcription: InsertTranscription): Promise<Transcription>;
  deleteTranscription(id: string): Promise<boolean>;
}

export class PostgresStorage implements IStorage {
  async getTranscriptions(searchQuery?: string): Promise<Transcription[]> {
    if (searchQuery) {
      return await db
        .select()
        .from(transcriptions)
        .where(
          or(
            ilike(transcriptions.filename, `%${searchQuery}%`),
            ilike(transcriptions.text, `%${searchQuery}%`)
          )
        )
        .orderBy(desc(transcriptions.createdAt));
    }
    
    return await db
      .select()
      .from(transcriptions)
      .orderBy(desc(transcriptions.createdAt));
  }

  async getTranscription(id: string): Promise<Transcription | undefined> {
    const results = await db
      .select()
      .from(transcriptions)
      .where(eq(transcriptions.id, id))
      .limit(1);
    return results[0];
  }

  async createTranscription(insertTranscription: InsertTranscription): Promise<Transcription> {
    const results = await db
      .insert(transcriptions)
      .values(insertTranscription)
      .returning();
    return results[0];
  }

  async deleteTranscription(id: string): Promise<boolean> {
    const result = await db
      .delete(transcriptions)
      .where(eq(transcriptions.id, id))
      .returning();
    return result.length > 0;
  }
}

export const storage = new PostgresStorage();
