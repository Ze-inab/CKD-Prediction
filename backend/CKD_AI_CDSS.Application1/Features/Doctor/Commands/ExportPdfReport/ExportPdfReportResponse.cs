using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Commands.ExportPdfReport
{
    public class ExportPdfReportResponse
    {
        public byte[] FileContents { get; set; } = [];

        public string FileName { get; set; } = string.Empty;
    }
}
