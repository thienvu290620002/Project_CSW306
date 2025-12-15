namespace ClinicAppointment.DTOs.Schedules
{
    public class ScheduleUpdateDto
    {
        public DateTime? Date { get; set; }
        public TimeSpan? StartTime { get; set; }
        public TimeSpan? EndTime { get; set; }
        public int MaxPatients { get; set; }
    }
}
