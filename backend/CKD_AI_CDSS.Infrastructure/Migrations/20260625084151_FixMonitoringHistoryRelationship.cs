using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CKD_AI_CDSS.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class FixMonitoringHistoryRelationship : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_MonitoringHistory_Predictions_PredictionId1",
                table: "MonitoringHistory");

            migrationBuilder.DropForeignKey(
                name: "FK_MonitoringHistory_Predictions_PredictionId2",
                table: "MonitoringHistory");

            migrationBuilder.DropIndex(
                name: "IX_MonitoringHistory_PredictionId1",
                table: "MonitoringHistory");

            migrationBuilder.DropIndex(
                name: "IX_MonitoringHistory_PredictionId2",
                table: "MonitoringHistory");

            migrationBuilder.DropColumn(
                name: "PredictionId1",
                table: "MonitoringHistory");

            migrationBuilder.DropColumn(
                name: "PredictionId2",
                table: "MonitoringHistory");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PredictionId1",
                table: "MonitoringHistory",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PredictionId2",
                table: "MonitoringHistory",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MonitoringHistory_PredictionId1",
                table: "MonitoringHistory",
                column: "PredictionId1");

            migrationBuilder.CreateIndex(
                name: "IX_MonitoringHistory_PredictionId2",
                table: "MonitoringHistory",
                column: "PredictionId2",
                unique: true,
                filter: "[PredictionId2] IS NOT NULL");

            migrationBuilder.AddForeignKey(
                name: "FK_MonitoringHistory_Predictions_PredictionId1",
                table: "MonitoringHistory",
                column: "PredictionId1",
                principalTable: "Predictions",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_MonitoringHistory_Predictions_PredictionId2",
                table: "MonitoringHistory",
                column: "PredictionId2",
                principalTable: "Predictions",
                principalColumn: "Id");
        }
    }
}
