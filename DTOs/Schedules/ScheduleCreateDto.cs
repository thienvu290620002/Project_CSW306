namespace ClinicAppointment.DTOs.Schedules
{

    public class ScheduleCreateDto
    {
        public int DoctorId { get; set; }
        public DateTime Date { get; set; }
        public TimeSpan StartTime { get; set; }
        public TimeSpan EndTime { get; set; }
        public int MaxPatients { get; set; }
    }
}
