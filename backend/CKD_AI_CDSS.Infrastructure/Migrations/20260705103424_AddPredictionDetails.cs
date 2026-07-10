using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CKD_AI_CDSS.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddPredictionDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ActionPlan",
                table: "Predictions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AiSummary",
                table: "Predictions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "NextSteps",
                table: "Predictions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Stage",
                table: "Predictions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Symptoms",
                table: "Predictions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Trend",
                table: "Predictions",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ActionPlan",
                table: "Predictions");

            migrationBuilder.DropColumn(
                name: "AiSummary",
                table: "Predictions");

            migrationBuilder.DropColumn(
                name: "NextSteps",
                table: "Predictions");

            migrationBuilder.DropColumn(
                name: "Stage",
                table: "Predictions");

            migrationBuilder.DropColumn(
                name: "Symptoms",
                table: "Predictions");

            migrationBuilder.DropColumn(
                name: "Trend",
                table: "Predictions");
        }
    }
}
