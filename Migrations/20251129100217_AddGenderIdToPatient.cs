using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ClinicAppointment.Migrations
{
    /// <inheritdoc />
    public partial class AddGenderIdToPatient : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "GenderId",
                table: "Patients",
                type: "int",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "GenderId",
                table: "Patients");
        }
    }
}
