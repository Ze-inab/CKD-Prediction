using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientDetails
{
    public class PatientDetailsDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public int? Age { get; set; }

        public string? MedicalHistory { get; set; }

        public string? Symptoms { get; set; }

        public decimal? BMI { get; set; }
    }

}
