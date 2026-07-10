using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Interfaces
{
    public interface IPredictionEngineService
    {
        (RiskLevel risk, decimal score) CalculateRisk(Patient patient);
    }
}
