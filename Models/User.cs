using System.ComponentModel.DataAnnotations;

namespace ClinicAppointment.Models
{
    public class User
    {
        public int UserId { get; set; }

        [Required(ErrorMessage = "Fullname is required")]
        [MaxLength(100)]
        public string Fullname { get; set; } = null!;

        public int? GenderId { get; set; }

        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email format")]
        [MaxLength(100)]
        public string Email { get; set; } = null!;

        [Required]
        [MinLength(60)] // BCrypt hash length
        public string PasswordHash { get; set; } = null!;

        [Required]
        [Phone(ErrorMessage = "Invalid phone format")]
        [MaxLength(20)]
        public string Phone { get; set; } = null!;

        public int RoleId { get; set; }
        public bool IsActive { get; set; }
        public bool IsDelete { get; set; }

        [MaxLength(500)]
        public string? Avatar { get; set; }

        [MaxLength(10)]
        public string? ActiveCode { get; set; }

        public DateTime CreateAt { get; set; }
        public DateTime UpdateAt { get; set; }

        // Navigation properties
        public Role Role { get; set; } = null!;
        public Gender? Gender { get; set; }
        public Patient? Patient { get; set; }
        public Doctor? Doctor { get; set; }
    }
}
