import { Injectable } from '@nestjs/common';
import PDFDocument = require('pdfkit');
import { Attendance } from '../../attendance.entity';

@Injectable()
export class PdfService {
  async generateAttendanceReport(records: Attendance[]): Promise<Buffer> {
    const doc = new PDFDocument({ margin: 40 });
    const chunks: Buffer[] = [];

    return await new Promise<Buffer>((resolve, reject) => {
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(18).text('Attendance Report', { underline: true });
      doc.moveDown();

      doc.fontSize(12);
      records.forEach((r) => {
        const line = `${r.timestamp.toISOString()} | ${r.status} | ${r.employee?.name ?? 'Unknown'} (${r.employee?.id ?? '-'})`;
        doc.text(line);
      });

      doc.end();
    });
  }
}
