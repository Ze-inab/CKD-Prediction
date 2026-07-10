using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Commands.UploadRetinalImage
{
    public class UploadRetinalImageResponse
    {
        public int ImageId { get; set; }

        public string Status { get; set; } = string.Empty;
    }
}
