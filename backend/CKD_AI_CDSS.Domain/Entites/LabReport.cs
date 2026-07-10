using CKD_AI_CDSS.Domain.Common;
using CKD_AI_CDSS.Domain.Enums;

namespace CKD_AI_CDSS.Domain.Entites;

public class LabReport : BaseEntity
{
    public int PatientId { get; set; }

    // Existing
    public decimal? Creatinine { get; set; }      // sc
    public decimal? Egfr { get; set; }
    public decimal? Urea { get; set; }            // bu
    public int? BloodPressure { get; set; }       // bp
    public decimal? Glucose { get; set; }         // bgr
    public decimal? Hemoglobin { get; set; }      // hemo
    public decimal? Albumin { get; set; }         // al
    public decimal? Sodium { get; set; }          // sod
    public decimal? Potassium { get; set; }       // pot

    // AI Features
    public string? SpecificGravity { get; set; }      // sg
    public int? Sugar { get; set; }                   // su
    public decimal? PackedCellVolume { get; set; }    // pcv
    public decimal? WhiteBloodCellCount { get; set; } // wbcc
    public decimal? RedBloodCellCount { get; set; }   // rbcc

    public string? RedBloodCells { get; set; }        // rbc
    public string? PusCell { get; set; }              // pc
    public string? PusCellClumps { get; set; }        // pcc
    public string? Bacteria { get; set; }             // ba

    public bool? Hypertension { get; set; }           // htn
    public bool? DiabetesMellitus { get; set; }       // dm
    public bool? CoronaryArteryDisease { get; set; }  // cad
    public bool? PedalEdema { get; set; }             // pe
    public bool? Anemia { get; set; }                 // ane

    public string? Appetite { get; set; }             // appet

    public string FilePath { get; set; } = string.Empty;

    public ProcessingStatus Status { get; set; }

    public Patient Patient { get; set; } = null!;
}