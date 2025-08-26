import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class GrokService {
  private readonly apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
  private readonly apiKey = process.env.GROK_API_KEY;

  async generateAttendanceEmail(
    employeeName: string,
    status: 'IN' | 'OUT',
    timestamp: string,
  ): Promise<string> {
    const prompt = `
Hi ${employeeName}, you just ${status === 'IN' ? 'checked in' : 'checked out'} at ${timestamp}. 
Write a warm, quick email (~3 lines). Keep it friendly and modern, no robotic stuff. No 'hey, this is your message stuff'at the beginning of the message, keep it organised and cleand and interesting please.
At the end, include a short motivational quote on a new line .
`;

    try {
      const response = await axios.post(
        this.apiUrl,
        {
          model: 'llama3-70b-8192', // or your preferred model
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const content = response.data?.choices?.[0]?.message?.content;
      if (!content) {
        console.error('Grok returned no message:', response.data);
        return '🙂 Attendance recorded!';
      }

      return content.trim();
    } catch (err: any) {
      console.error('Groq API error:', err?.response?.data ?? err.message);
      return '🙂 Attendance recorded!';
    }
  }
}
