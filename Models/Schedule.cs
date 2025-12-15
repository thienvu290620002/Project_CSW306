using ClinicAppointment.Models;

namespace ClinicAppointment.Models
{
    public class Schedule
    {
        public int ScheduleId { get; set; }
        public int? DoctorId { get; set; }
        public DateTime Date { get; set; }
        public TimeSpan StartTime { get; set; }
        public TimeSpan EndTime { get; set; }
        public int MaxPatients { get; set; } = 20;
        public DateTime CreateAt { get; set; }
        public DateTime UpdateAt { get; set; }

        public Doctor? Doctor { get; set; }
        public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    }

}
