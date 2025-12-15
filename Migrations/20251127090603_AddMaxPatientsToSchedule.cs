using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ClinicAppointment.Migrations
{
    /// <inheritdoc />
    public partial class AddMaxPatientsToSchedule : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "MaxPatients",
                table: "Schedules",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "MaxPatients",
                table: "Schedules");
        }
    }
}
