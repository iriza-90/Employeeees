import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { Attendance } from '../../attendance.entity';

@Injectable()
export class ExcelService {
  async generateAttendanceExcel(records: Attendance[]): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Attendance');

    ws.columns = [
      { header: 'Timestamp', key: 'timestamp', width: 28 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Employee ID', key: 'employeeId', width: 15 },
      { header: 'Employee Name', key: 'employeeName', width: 25 },
    ];

    records.forEach((r) =>
      ws.addRow({
        timestamp: r.timestamp?.toISOString?.() ?? r.timestamp,
        status: r.status,
        employeeId: r.employee?.id,
        employeeName: r.employee?.name,
      }),
    );

    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }
}
