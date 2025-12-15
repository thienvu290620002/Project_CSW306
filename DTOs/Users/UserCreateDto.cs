using System.ComponentModel.DataAnnotations;

namespace ClinicAppointment.DTOs
{
    public class UserCreateDto
    {
        [Required]
        public string Fullname { get; set; } = null!;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = null!;

        [Required]
        [Phone]
        public string Phone { get; set; } = null!;

        [Required]
        public string Password { get; set; } = null!;

        public int RoleId { get; set; } // cho admin set
    }
}
