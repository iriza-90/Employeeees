import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { transporter } from '../auth/utils/mailer'; 

@Processor('attendance-email')
export class EmailProcessor {
  @Process('attendanceEmail')
  async handleAttendanceEmail(job: Job<{
    to: string;
    name: string;
    status: 'IN' | 'OUT';
    timestamp: string;
    message: string;
  }>) {
    const { to, name, status, timestamp, message } = job.data;

    const mailOptions = {
      from: `"Boss 🤭" <${process.env.GMAIL_USER}>`,
      to,
      subject: `Attendance ${status} recorded for ${name}`,
      text: message || `Attendance ${status} at ${timestamp}`,
    };

    const info = await transporter.sendMail(mailOptions);
    return info;
  }
}
