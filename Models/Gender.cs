namespace ClinicAppointment.Models
{
    public class Gender
    {
        public int GenderId { get; set; }
        public String Name { get; set; }
        public DateTime? CreateAt { get; set; }
        public DateTime? UpdateAt { get; set; }

        public ICollection<User> Users { get; set; } = new List<User>();
    }
}
