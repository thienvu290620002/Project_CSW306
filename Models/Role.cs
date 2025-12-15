namespace ClinicAppointment.Models
{
    public class Role
    {
        public int RoleId { get; set; }
        public string Name { get; set; } = null!;
        public bool IsActive { get; set; }
        public bool? IsDelete { get; set; }
        public DateTime? CreateAt { get; set; }
        public DateTime? UpdateAt { get; set; }

        public ICollection<User> Users { get; set; } = new List<User>();
    }
}
