using System.ComponentModel.DataAnnotations;

namespace ClinicAppointment.Models
{
    public class Doctor
    {
        public int DoctorId { get; set; }
        public int? UserId { get; set; }
        public DateTime? Dob { get; set; }

        [MaxLength(200)]
        public string? Specialization { get; set; }

        [Range(0, 100, ErrorMessage = "Experience must be between 0 and 100 years")]
        public int? Experience { get; set; }

        public int? RoomId { get; set; }
        public string? Biography { get; set; }
        public DateTime CreateAt { get; set; }
        public DateTime UpdateAt { get; set; }

        // Navigation
        public User? User { get; set; }
        public Room? Room { get; set; }
        public ICollection<Schedule> Schedules { get; set; } = new List<Schedule>();
        public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    }

}
