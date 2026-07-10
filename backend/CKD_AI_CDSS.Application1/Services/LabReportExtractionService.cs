using System.Text;
using System.Text.RegularExpressions;
using UglyToad.PdfPig;

namespace CKD_AI_CDSS.Application1.Services;

public class LabReportExtractionService : ILabReportExtractionService
{
    public async Task<LabValues> ExtractAsync(string filePath)
    {
        var result = new LabValues();

        var builder = new StringBuilder();

        using (var pdf = PdfDocument.Open(filePath))
        {
            foreach (var page in pdf.GetPages())
            {
                builder.AppendLine(page.Text);
            }
        }

        var text = builder.ToString();

        // eGFR
        var egfr = Regex.Match(
            text,
            @"eGFR\s*[:=]?\s*(\d+(\.\d+)?)",
            RegexOptions.IgnoreCase);

        if (egfr.Success)
            result.Egfr = decimal.Parse(egfr.Groups[1].Value);

        // Creatinine
        var creatinine = Regex.Match(
            text,
            @"Creatinine\s*[:=]?\s*(\d+(\.\d+)?)",
            RegexOptions.IgnoreCase);

        if (creatinine.Success)
            result.Creatinine = decimal.Parse(creatinine.Groups[1].Value);

        return await Task.FromResult(result);
    }
}