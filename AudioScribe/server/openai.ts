import OpenAI from "openai";
import fs from "fs";

// Using OpenAI's Whisper API for audio transcription
// Reference: javascript_openai blueprint
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function transcribeAudio(audioFilePath: string): Promise<{ text: string, duration: number }> {
  const audioReadStream = fs.createReadStream(audioFilePath);

  const transcription = await openai.audio.transcriptions.create({
    file: audioReadStream,
    model: "whisper-1",
    response_format: "verbose_json",
  });

  return {
    text: transcription.text,
    duration: Math.round((transcription as any).duration || 0),
  };
}
