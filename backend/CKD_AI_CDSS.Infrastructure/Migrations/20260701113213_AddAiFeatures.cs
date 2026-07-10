using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CKD_AI_CDSS.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddAiFeatures : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<int>(
                name: "BloodPressure",
                table: "LabReports",
                type: "int",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "Anemia",
                table: "LabReports",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Appetite",
                table: "LabReports",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Bacteria",
                table: "LabReports",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "CoronaryArteryDisease",
                table: "LabReports",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "DiabetesMellitus",
                table: "LabReports",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "Hypertension",
                table: "LabReports",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "PackedCellVolume",
                table: "LabReports",
                type: "decimal(18,2)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "PedalEdema",
                table: "LabReports",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PusCell",
                table: "LabReports",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PusCellClumps",
                table: "LabReports",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "RedBloodCellCount",
                table: "LabReports",
                type: "decimal(18,2)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RedBloodCells",
                table: "LabReports",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SpecificGravity",
                table: "LabReports",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Sugar",
                table: "LabReports",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "WhiteBloodCellCount",
                table: "LabReports",
                type: "decimal(18,2)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Anemia",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "Appetite",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "Bacteria",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "CoronaryArteryDisease",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "DiabetesMellitus",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "Hypertension",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "PackedCellVolume",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "PedalEdema",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "PusCell",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "PusCellClumps",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "RedBloodCellCount",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "RedBloodCells",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "SpecificGravity",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "Sugar",
                table: "LabReports");

            migrationBuilder.DropColumn(
                name: "WhiteBloodCellCount",
                table: "LabReports");

            migrationBuilder.AlterColumn<string>(
                name: "BloodPressure",
                table: "LabReports",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);
        }
    }
}
